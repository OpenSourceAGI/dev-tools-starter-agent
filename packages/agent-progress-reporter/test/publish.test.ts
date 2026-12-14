import { afterEach, describe, expect, it, vi } from "vitest";
import { publishLinear, publishPlane, type Payload } from "../src/publish.js";

const payload: Payload = {
  repo: "acme/app",
  periodLabel: "2026-03-03_2026-03-10",
  docTitle: "Weekly Work Report - acme/app - 2026-03-10",
  docMarkdown: "# Report",
  docHtml: "<h1>Report</h1>",
  summaryTitle: "Weekly Summary - acme/app - 2026-03-10",
  summaryMarkdown: "**Week of ...**",
  summaryHtml: "<p>summary</p>",
  health: "onTrack",
};

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
  vi.restoreAllMocks();
  delete process.env.LINEAR_API_KEY;
  delete process.env.LINEAR_PROJECT_ID;
  delete process.env.PLANE_API_KEY;
  delete process.env.PLANE_WORKSPACE_SLUG;
  delete process.env.PLANE_PROJECT_ID;
  delete process.env.PLANE_BASE_URL;
});

describe("publishLinear", () => {
  it("sends Authorization without Bearer and creates document + update", async () => {
    process.env.LINEAR_API_KEY = "lin_key";
    process.env.LINEAR_PROJECT_ID = "proj-uuid";

    const fetchMock = vi.fn(async (_url: string | URL | Request, init?: RequestInit) => {
      const body = JSON.parse(String(init?.body));
      const headers = init?.headers as Record<string, string>;
      expect(headers.Authorization).toBe("lin_key");
      expect(headers.Authorization).not.toMatch(/^Bearer /);

      if (body.query.includes("documentCreate")) {
        return new Response(
          JSON.stringify({
            data: {
              documentCreate: {
                success: true,
                document: { id: "d1", title: payload.docTitle, url: "https://linear.app/doc/1" },
              },
            },
          }),
          { status: 200 }
        );
      }
      return new Response(
        JSON.stringify({
          data: {
            projectUpdateCreate: {
              success: true,
              projectUpdate: { id: "u1", url: "https://linear.app/update/1" },
            },
          },
        }),
        { status: 200 }
      );
    });
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const links = await publishLinear(payload);
    expect(links).toEqual([
      "Linear document: https://linear.app/doc/1",
      "Linear project update: https://linear.app/update/1",
    ]);
    expect(fetchMock).toHaveBeenCalledTimes(2);

    const updateBody = JSON.parse(String(fetchMock.mock.calls[1][1]?.body));
    expect(updateBody.variables.input.health).toBe("onTrack");
    expect(updateBody.variables.input.body).toContain("https://linear.app/doc/1");
  });
});

describe("publishPlane", () => {
  it("posts with X-API-Key and creates page + work item", async () => {
    process.env.PLANE_API_KEY = "plane_key";
    process.env.PLANE_WORKSPACE_SLUG = "acme";
    process.env.PLANE_PROJECT_ID = "proj-1";

    const fetchMock = vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
      const headers = init?.headers as Record<string, string>;
      expect(headers["X-API-Key"]).toBe("plane_key");
      expect(String(url)).toContain("/api/v1/workspaces/acme/projects/proj-1/");
      if (String(url).endsWith("/pages/")) {
        return new Response(JSON.stringify({ id: "page-1" }), { status: 201 });
      }
      expect(String(url).endsWith("/work-items/")).toBe(true);
      return new Response(JSON.stringify({ id: "item-1" }), { status: 201 });
    });
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const links = await publishPlane(payload);
    expect(links).toEqual([
      "Plane page created: page-1",
      "Plane work item created: item-1",
    ]);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
