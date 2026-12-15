import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { OutboundMessage, ProxyResponse } from "../webview-ui/src/protocol";

/**
 * The webview's half of the API bridge. It is what lets the CCCP dashboard's
 * components be reused unchanged: they keep calling `fetch("/api/...")` as if
 * they were served by Next.js, and this turns each call into a request the
 * extension host performs.
 *
 * These tests used to need a browser-like Vitest environment. In the monorepo
 * CI install, that optional peer often fails to resolve in the worker, so the
 * bridge file never starts, junit only records the other 23 tests, and
 * `test:ci` exits 1 with no failure text when only the junit reporter is on.
 * A tiny in-process DOM stand-in keeps the suite on the default node pool.
 */

class FakeAnchor {
  constructor(
    private readonly doc: FakeDocument,
    readonly hrefAttr: string,
  ) {}

  getAttribute(name: string): string | null {
    return name === "href" ? this.hrefAttr : null;
  }

  get href(): string {
    if (this.hrefAttr.startsWith("#")) return this.hrefAttr;
    return this.hrefAttr;
  }

  closest(selector: string): FakeAnchor | null {
    return selector === "a[href]" ? this : null;
  }

  click(): void {
    this.doc.dispatchClick(this);
  }
}

class FakeDocument {
  body = { innerHTML: "" };
  private clickListeners: Array<(event: { target: FakeAnchor | null; preventDefault(): void }) => void> = [];

  getElementById(id: string): { textContent: string | null } | null {
    const match = this.body.innerHTML.match(
      new RegExp(`<script[^>]*\\bid=["']${id}["'][^>]*>([\\s\\S]*?)</script>`, "i"),
    );
    if (!match) return null;
    return { textContent: match[1] ?? null };
  }

  querySelector(selector: string): FakeAnchor | null {
    if (selector !== "a") return null;
    const match = this.body.innerHTML.match(/<a\s+href=["']([^"']*)["'][^>]*>/i);
    if (!match) return null;
    return new FakeAnchor(this, match[1] ?? "");
  }

  addEventListener(type: string, listener: (event: { target: FakeAnchor | null; preventDefault(): void }) => void): void {
    if (type === "click") this.clickListeners.push(listener);
  }

  dispatchClick(anchor: FakeAnchor): void {
    const event = {
      target: anchor,
      preventDefault() {},
    };
    for (const listener of this.clickListeners) listener(event);
  }
}

/**
 * Minimal window stand-in. `open` is backed by `globalThis.open` so the bridge's
 * `globalThis.open = ...` assignment is what `window.open(...)` calls next —
 * matching a browser realm where those are the same function.
 */
class FakeWindow extends EventTarget {
  readonly document: FakeDocument;

  constructor(document: FakeDocument) {
    super();
    this.document = document;
  }

  get open(): typeof globalThis.open {
    return globalThis.open;
  }

  set open(value: typeof globalThis.open) {
    globalThis.open = value;
  }
}

const posted: OutboundMessage[] = [];
let fakeWindow: FakeWindow;
let fakeDocument: FakeDocument;

/**
 * Waits for the patched `fetch` to post its request -- it reads the body
 * asynchronously first -- then replies the way the extension host would.
 */
async function respond(response: Partial<ProxyResponse> = {}): Promise<void> {
  let request: OutboundMessage | undefined;

  for (let attempt = 0; attempt < 50 && !request; attempt++) {
    request = posted.filter((message) => message.type === "apiRequest").at(-1);
    if (!request) await new Promise((resolve) => setTimeout(resolve, 0));
  }

  if (request?.type !== "apiRequest") throw new Error("no request was posted");

  fakeWindow.dispatchEvent(
    new MessageEvent("message", {
      data: {
        type: "apiResponse",
        requestId: request.requestId,
        response: { status: 200, statusText: "OK", headers: {}, body: "{}", ...response },
      },
    }),
  );
}

async function loadBridge() {
  vi.stubGlobal("acquireVsCodeApi", () => ({
    postMessage: (message: OutboundMessage) => void posted.push(message),
    getState: () => undefined,
    setState: () => undefined,
  }));

  vi.resetModules();
  return import("../webview-ui/src/bridge");
}

beforeEach(() => {
  posted.length = 0;
  fakeDocument = new FakeDocument();
  fakeWindow = new FakeWindow(fakeDocument);

  vi.stubGlobal("window", fakeWindow);
  vi.stubGlobal("document", fakeDocument);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("installApiBridge", () => {
  it("relays a relative CCCP API call to the extension host", async () => {
    const { installApiBridge } = await loadBridge();
    installApiBridge();

    const pending = fetch("/api/instances", {
      method: "GET",
      headers: { "x-aws-region": "us-east-1" },
    });

    await respond({ body: JSON.stringify({ instances: [] }) });

    const response = await pending;
    expect(response.ok).toBe(true);
    expect(await response.json()).toEqual({ instances: [] });

    const sent = posted.at(-1);
    expect(sent).toMatchObject({
      type: "apiRequest",
      request: { method: "GET", path: "/api/instances", headers: { "x-aws-region": "us-east-1" } },
    });
  });

  it("forwards the JSON body of a POST", async () => {
    const { installApiBridge } = await loadBridge();
    installApiBridge();

    const pending = fetch("/api/credentials", {
      method: "post",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ region: "eu-west-1" }),
    });
    await respond();
    await pending;

    const sent = posted.at(-1);
    expect(sent).toMatchObject({ type: "apiRequest" });
    if (sent?.type !== "apiRequest") throw new Error("unreachable");
    expect(sent.request.method).toBe("POST");
    expect(JSON.parse(sent.request.body!)).toEqual({ region: "eu-west-1" });
  });

  it("preserves a non-ok status so the components' error paths still run", async () => {
    const { installApiBridge } = await loadBridge();
    installApiBridge();

    const pending = fetch("/api/instances");
    await respond({ status: 502, statusText: "Bad Gateway", body: JSON.stringify({ message: "unreachable" }) });

    const response = await pending;
    expect(response.ok).toBe(false);
    expect(response.status).toBe(502);
    expect((await response.json()).message).toBe("unreachable");
  });

  it("builds a bodyless Response for statuses that forbid one", async () => {
    const { installApiBridge } = await loadBridge();
    installApiBridge();

    const pending = fetch("/api/instances", { method: "DELETE" });
    await respond({ status: 204, statusText: "No Content", body: "" });

    await expect(pending).resolves.toMatchObject({ status: 204 });
  });

  it("cancels the host request when the caller aborts", async () => {
    const { installApiBridge } = await loadBridge();
    installApiBridge();

    const controller = new AbortController();
    const pending = fetch("/api/instances/all-regions", { signal: controller.signal });
    controller.abort();

    await expect(pending).rejects.toMatchObject({ name: "AbortError" });
    expect(posted.at(-1)).toMatchObject({ type: "cancelRequest" });
  });

  it("leaves absolute URLs to the platform, where the CSP can reject them", async () => {
    const nativeFetch = vi.fn(async () => new Response("ok"));
    vi.stubGlobal("fetch", nativeFetch);

    const { installApiBridge } = await loadBridge();
    installApiBridge();

    await fetch("https://example.com/thing");

    expect(nativeFetch).toHaveBeenCalledOnce();
    expect(posted.filter((message) => message.type === "apiRequest")).toHaveLength(0);
  });
});

describe("installExternalLinkBridge", () => {
  it("sends window.open through the host so a real browser handles it", async () => {
    const { installExternalLinkBridge } = await loadBridge();
    installExternalLinkBridge();

    window.open("http://203.0.113.10:3000", "_blank");

    expect(posted.at(-1)).toEqual({ type: "openExternal", url: "http://203.0.113.10:3000" });
  });

  it("does the same for a clicked link, which a webview would otherwise ignore", async () => {
    const { installExternalLinkBridge } = await loadBridge();
    installExternalLinkBridge();

    document.body.innerHTML = '<a href="https://hub.docker.com/_/nginx">nginx</a>';
    document.querySelector("a")!.click();

    expect(posted.at(-1)).toEqual({ type: "openExternal", url: "https://hub.docker.com/_/nginx" });
  });

  it("leaves in-page anchors alone", async () => {
    const { installExternalLinkBridge } = await loadBridge();
    installExternalLinkBridge();

    document.body.innerHTML = '<a href="#section">jump</a>';
    document.querySelector("a")!.click();

    expect(posted.filter((message) => message.type === "openExternal")).toHaveLength(0);
  });
});

describe("readBootstrap", () => {
  it("reads the config the extension host injected", async () => {
    document.body.innerHTML =
      '<script type="application/json" id="cccp-bootstrap">{"serverUrl":"https://cccp.example.com","followVsCodeTheme":false}</script>';

    const { readBootstrap } = await import("../webview-ui/src/protocol");
    expect(readBootstrap()).toEqual({ serverUrl: "https://cccp.example.com", followVsCodeTheme: false });
  });

  it("falls back to safe defaults when the payload is unreadable", async () => {
    document.body.innerHTML = '<script type="application/json" id="cccp-bootstrap">not json</script>';

    const { readBootstrap } = await import("../webview-ui/src/protocol");
    expect(readBootstrap()).toEqual({ serverUrl: "", followVsCodeTheme: true });
  });
});
