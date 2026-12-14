export interface Payload {
  repo: string;
  periodLabel: string;
  docTitle: string;
  docMarkdown: string;
  docHtml: string;
  summaryTitle: string;
  summaryMarkdown: string;
  summaryHtml: string;
  health: "onTrack" | "atRisk" | "offTrack";
}

function need(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing required env var: ${name}`);
  return v;
}

async function readJson(res: Response, label: string): Promise<any> {
  const text = await res.text();
  let json: any;
  try {
    json = JSON.parse(text);
  } catch {
    json = { raw: text };
  }
  if (!res.ok) throw new Error(`${label} failed (${res.status}): ${text.slice(0, 500)}`);
  return json;
}

/* ---------------------------- Linear ---------------------------- */

async function linear<T = any>(query: string, variables: Record<string, unknown>): Promise<T> {
  const res = await fetch("https://api.linear.app/graphql", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      // Personal API keys go in Authorization WITHOUT a "Bearer" prefix.
      Authorization: need("LINEAR_API_KEY"),
    },
    body: JSON.stringify({ query, variables }),
  });
  const json = await readJson(res, "Linear request");
  if (json.errors?.length) throw new Error(`Linear GraphQL error: ${JSON.stringify(json.errors)}`);
  return json.data as T;
}

export async function publishLinear(p: Payload): Promise<string[]> {
  const projectId = need("LINEAR_PROJECT_ID");
  const links: string[] = [];

  const doc = await linear(
    `mutation DocumentCreate($input: DocumentCreateInput!) {
       documentCreate(input: $input) { success document { id title url } }
     }`,
    { input: { title: p.docTitle, content: p.docMarkdown, projectId } }
  );
  if (!doc.documentCreate?.success) throw new Error("Linear documentCreate returned success=false");
  links.push(`Linear document: ${doc.documentCreate.document.url}`);

  const upd = await linear(
    `mutation ProjectUpdateCreate($input: ProjectUpdateCreateInput!) {
       projectUpdateCreate(input: $input) { success projectUpdate { id url } }
     }`,
    {
      input: {
        projectId,
        body: `${p.summaryMarkdown}\n\nFull report: ${doc.documentCreate.document.url}`,
        health: p.health,
      },
    }
  );
  if (!upd.projectUpdateCreate?.success) throw new Error("Linear projectUpdateCreate returned success=false");
  links.push(`Linear project update: ${upd.projectUpdateCreate.projectUpdate.url}`);
  return links;
}

/* ----------------------------- Plane ---------------------------- */

async function plane(path: string, body: unknown): Promise<any> {
  const base = (process.env.PLANE_BASE_URL || "https://api.plane.so").replace(/\/$/, "");
  const res = await fetch(`${base}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-API-Key": need("PLANE_API_KEY") },
    body: JSON.stringify(body),
  });
  return readJson(res, `Plane POST ${path}`);
}

export async function publishPlane(p: Payload): Promise<string[]> {
  const slug = need("PLANE_WORKSPACE_SLUG");
  const projectId = need("PLANE_PROJECT_ID");
  const root = `/api/v1/workspaces/${slug}/projects/${projectId}`;
  const links: string[] = [];

  const page = await plane(`${root}/pages/`, {
    name: p.docTitle,
    description_html: p.docHtml,
    external_source: "github",
    external_id: `${p.repo}:${p.periodLabel}`,
  });
  links.push(`Plane page created: ${page.id}`);

  const item = await plane(`${root}/work-items/`, {
    name: p.summaryTitle,
    description_html: p.summaryHtml,
  });
  links.push(`Plane work item created: ${item.id}`);
  return links;
}
