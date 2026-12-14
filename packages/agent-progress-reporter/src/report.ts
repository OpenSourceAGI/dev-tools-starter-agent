#!/usr/bin/env node
import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { publishLinear, publishPlane, type Payload } from "./publish.js";

export type IssueType = "Story" | "Bug" | "Task";

export interface Commit {
  sha: string;
  url: string;
  message: string;
  author: string;
  date: string;
  type: IssueType;
  keys: string[];
}

export interface PullRequest {
  number: number;
  title: string;
  url: string;
  author: string;
  mergedAt: string;
  labels: string[];
}

export const KEY_RE = /\b[A-Z][A-Z0-9]+-\d+\b/g;

export function classify(msg: string): IssueType {
  const m = msg.toLowerCase();
  if (/^(feat|feature)(\(.+\))?!?:/.test(m)) return "Story";
  if (/^(fix|bugfix|hotfix)(\(.+\))?!?:/.test(m) || /\bfix(es|ed)?\b/.test(m)) return "Bug";
  return "Task";
}

export function stats(commits: Commit[], prs: PullRequest[]) {
  const tickets = new Set(commits.flatMap((c) => c.keys));
  return {
    commits: commits.length,
    prs: prs.length,
    contributors: new Set(commits.map((c) => c.author)).size,
    tickets: tickets.size,
    stories: commits.filter((c) => c.type === "Story").length,
    bugs: commits.filter((c) => c.type === "Bug").length,
    tasks: commits.filter((c) => c.type === "Task").length,
  };
}

export function health(s: ReturnType<typeof stats>): Payload["health"] {
  if (s.commits === 0) return "offTrack";
  if (s.bugs > s.stories + s.tasks) return "atRisk";
  return "onTrack";
}

const API = "https://api.github.com";

async function gh<T>(
  token: string,
  path: string,
  params: Record<string, string | number> = {}
): Promise<T[]> {
  const out: T[] = [];
  for (let page = 1; ; page++) {
    const qs = new URLSearchParams({
      per_page: "100",
      page: String(page),
      ...Object.fromEntries(Object.entries(params).map(([k, v]) => [k, String(v)])),
    });
    const res = await fetch(`${API}${path}?${qs}`, {
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${token}`,
        "X-GitHub-Api-Version": "2022-11-28",
      },
    });
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}: ${path}`);
    const data = (await res.json()) as T[];
    out.push(...data);
    if (data.length < 100) break;
  }
  return out;
}

async function getCommits(
  token: string,
  repo: string,
  since: Date,
  until: Date,
  authorFilter: string
): Promise<Commit[]> {
  const params: Record<string, string> = { since: since.toISOString(), until: until.toISOString() };
  if (authorFilter) params.author = authorFilter;
  const raw = await gh<any>(token, `/repos/${repo}/commits`, params);
  return raw
    .map((c): Commit => {
      const message: string = c.commit.message.split("\n")[0];
      return {
        sha: c.sha.slice(0, 7),
        url: c.html_url,
        message,
        author: c.author?.login ?? c.commit.author.name,
        date: c.commit.author.date,
        type: classify(message),
        keys: [...new Set(message.match(/\b[A-Z][A-Z0-9]+-\d+\b/g) ?? [])],
      };
    })
    .filter((c) => !/^merge\b/i.test(c.message));
}

async function getMergedPRs(
  token: string,
  repo: string,
  since: Date,
  authorFilter: string
): Promise<PullRequest[]> {
  const raw = await gh<any>(token, `/repos/${repo}/pulls`, {
    state: "closed",
    sort: "updated",
    direction: "desc",
  });
  return raw
    .filter((p) => p.merged_at && new Date(p.merged_at) >= since)
    .filter((p) => !authorFilter || p.user?.login === authorFilter)
    .map(
      (p): PullRequest => ({
        number: p.number,
        title: p.title,
        url: p.html_url,
        author: p.user?.login ?? "unknown",
        mergedAt: p.merged_at,
        labels: (p.labels ?? []).map((l: any) => l.name),
      })
    );
}

const fmt = (d: string) => d.slice(0, 10);
const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function groupBy<T>(items: T[], key: (t: T) => string): Map<string, T[]> {
  const m = new Map<string, T[]>();
  for (const i of items) {
    const k = key(i);
    m.set(k, [...(m.get(k) ?? []), i]);
  }
  return m;
}

function toMarkdown(
  repo: string,
  since: Date,
  until: Date,
  authorFilter: string,
  commits: Commit[],
  prs: PullRequest[]
): string {
  const s = stats(commits, prs);
  const icon: Record<IssueType, string> = { Story: "🟢", Bug: "🔴", Task: "🔵" };
  const L: string[] = [];

  L.push(`# Weekly Work Report: ${repo}`);
  L.push(
    `**Period:** ${fmt(since.toISOString())} to ${fmt(until.toISOString())}` +
      (authorFilter ? `  |  **Assignee:** @${authorFilter}` : "")
  );
  L.push("");
  L.push("## Sprint Summary");
  L.push("| Commits | Merged PRs | Contributors | Tickets | Stories | Bugs | Tasks |");
  L.push("|---:|---:|---:|---:|---:|---:|---:|");
  L.push(
    `| ${s.commits} | ${s.prs} | ${s.contributors} | ${s.tickets} | ${s.stories} | ${s.bugs} | ${s.tasks} |`
  );
  L.push("");

  L.push("## Done (Merged Pull Requests)");
  if (prs.length === 0) L.push("_No merged pull requests._");
  else {
    L.push("| Key | Summary | Assignee | Labels | Resolved |");
    L.push("|---|---|---|---|---|");
    for (const p of prs)
      L.push(
        `| [#${p.number}](${p.url}) | ${p.title.replace(/\|/g, "\\|")} | @${p.author} | ${p.labels.join(", ") || "-"} | ${fmt(p.mergedAt)} |`
      );
  }
  L.push("");

  const withKeys = commits.filter((c) => c.keys.length);
  L.push("## Tickets Worked");
  if (withKeys.length === 0) L.push("_No ticket keys (e.g. ABC-123) found in commit messages._");
  else {
    const byKey = groupBy(
      withKeys.flatMap((c) => c.keys.map((k) => ({ k, c }))),
      (x) => x.k
    );
    L.push("| Ticket | Type | Commits | Latest activity |");
    L.push("|---|---|---:|---|");
    for (const [k, items] of [...byKey].sort()) {
      const types = [...new Set(items.map((i) => i.c.type))].join(", ");
      const latest = items.map((i) => i.c.date).sort().at(-1)!;
      L.push(`| **${k}** | ${types} | ${items.length} | ${fmt(latest)} |`);
    }
  }
  L.push("");

  L.push("## Activity by Issue Type");
  for (const t of ["Story", "Bug", "Task"] as IssueType[]) {
    const items = commits.filter((c) => c.type === t);
    if (!items.length) continue;
    L.push(`### ${icon[t]} ${t} (${items.length})`);
    for (const c of items)
      L.push(`- ${c.message} ([${c.sha}](${c.url})) - @${c.author}, ${fmt(c.date)}`);
    L.push("");
  }

  L.push("## Activity by Day");
  const byDay = groupBy(commits, (c) => fmt(c.date));
  for (const day of [...byDay.keys()].sort().reverse())
    L.push(`- **${day}**: ${byDay.get(day)!.length} commits`);
  L.push("");
  return L.join("\n");
}

function summaryLines(
  since: Date,
  until: Date,
  commits: Commit[],
  prs: PullRequest[]
): { md: string; html: string } {
  const s = stats(commits, prs);
  const period = `${fmt(since.toISOString())} to ${fmt(until.toISOString())}`;
  const top = prs.slice(0, 5);
  const keys = [...new Set(commits.flatMap((c) => c.keys))].slice(0, 10);

  const md = [
    `**Week of ${period}**`,
    "",
    `- ${s.commits} commits from ${s.contributors} contributor(s)`,
    `- ${s.prs} pull request(s) merged`,
    `- Mix: ${s.stories} stories, ${s.bugs} bugs, ${s.tasks} tasks`,
    keys.length ? `- Tickets touched: ${keys.join(", ")}` : "- Tickets touched: none referenced",
    ...(top.length ? ["", "**Highlights**", ...top.map((p) => `- ${p.title} (#${p.number})`)] : []),
  ].join("\n");

  const html =
    `<p><strong>Week of ${esc(period)}</strong></p><ul>` +
    `<li>${s.commits} commits from ${s.contributors} contributor(s)</li>` +
    `<li>${s.prs} pull request(s) merged</li>` +
    `<li>Mix: ${s.stories} stories, ${s.bugs} bugs, ${s.tasks} tasks</li>` +
    `<li>Tickets touched: ${keys.length ? esc(keys.join(", ")) : "none referenced"}</li></ul>` +
    (top.length
      ? `<p><strong>Highlights</strong></p><ul>${top
          .map((p) => `<li><a href="${esc(p.url)}">${esc(p.title)}</a> (#${p.number})</li>`)
          .join("")}</ul>`
      : "");
  return { md, html };
}

function toFragmentHtml(
  repo: string,
  since: Date,
  until: Date,
  commits: Commit[],
  prs: PullRequest[]
): string {
  const s = stats(commits, prs);
  const period = `${fmt(since.toISOString())} to ${fmt(until.toISOString())}`;
  const prItems = prs
    .map(
      (p) =>
        `<li><a href="${esc(p.url)}">#${p.number}</a> ${esc(p.title)} - @${esc(p.author)} (${fmt(p.mergedAt)})</li>`
    )
    .join("");
  const sections = (["Story", "Bug", "Task"] as IssueType[])
    .map((t) => {
      const items = commits.filter((c) => c.type === t);
      if (!items.length) return "";
      return `<h3>${t} (${items.length})</h3><ul>${items
        .map(
          (c) =>
            `<li>${c.keys.length ? `<strong>${esc(c.keys.join(", "))}</strong> ` : ""}${esc(c.message)} ` +
            `(<a href="${esc(c.url)}">${c.sha}</a>) - @${esc(c.author)}, ${fmt(c.date)}</li>`
        )
        .join("")}</ul>`;
    })
    .join("");

  return (
    `<h1>Weekly Work Report: ${esc(repo)}</h1><p>Period: ${esc(period)}</p>` +
    `<h2>Sprint Summary</h2><ul>` +
    `<li>Commits: ${s.commits}</li><li>Merged PRs: ${s.prs}</li><li>Contributors: ${s.contributors}</li>` +
    `<li>Tickets: ${s.tickets}</li><li>Stories: ${s.stories}</li><li>Bugs: ${s.bugs}</li><li>Tasks: ${s.tasks}</li></ul>` +
    `<h2>Done: Merged Pull Requests</h2>${prItems ? `<ul>${prItems}</ul>` : "<p>No merged pull requests.</p>"}` +
    `<h2>Activity by Issue Type</h2>${sections || "<p>No commits.</p>"}`
  );
}

function toHtml(
  repo: string,
  since: Date,
  until: Date,
  authorFilter: string,
  commits: Commit[],
  prs: PullRequest[]
): string {
  const s = stats(commits, prs);
  const color: Record<IssueType, string> = { Story: "#36b37e", Bug: "#e5493a", Task: "#4bade8" };
  const badge = (t: IssueType) =>
    `<span class="badge" style="background:${color[t]}">${t}</span>`;
  const tile = (n: number, label: string) =>
    `<div class="tile"><div class="n">${n}</div><div class="l">${label}</div></div>`;

  const prRows = prs
    .map(
      (p) => `<tr><td><a href="${esc(p.url)}">#${p.number}</a></td><td>${esc(p.title)}</td>
<td>@${esc(p.author)}</td><td>${p.labels.map((l) => `<span class="lbl">${esc(l)}</span>`).join(" ")}</td>
<td><span class="status">DONE</span></td><td>${fmt(p.mergedAt)}</td></tr>`
    )
    .join("");

  const commitRows = commits
    .map(
      (c) => `<tr><td>${badge(c.type)}</td>
<td>${c.keys.map((k) => `<b class="key">${esc(k)}</b>`).join(" ") || "-"}</td>
<td>${esc(c.message)}</td><td>@${esc(c.author)}</td>
<td><a href="${esc(c.url)}"><code>${c.sha}</code></a></td><td>${fmt(c.date)}</td></tr>`
    )
    .join("");

  return `<!doctype html><html><head><meta charset="utf-8">
<title>Weekly Work Report - ${esc(repo)}</title>
<style>
body{font-family:-apple-system,Segoe UI,Roboto,sans-serif;background:#f4f5f7;color:#172b4d;margin:0;padding:32px}
.wrap{max-width:1100px;margin:auto}
h1{margin:0 0 4px}.sub{color:#5e6c84;margin-bottom:24px}
.tiles{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:24px}
.tile{background:#fff;border-radius:3px;padding:16px 20px;min-width:120px;box-shadow:0 1px 1px rgba(9,30,66,.25)}
.n{font-size:28px;font-weight:600}.l{color:#5e6c84;font-size:12px;text-transform:uppercase}
section{background:#fff;border-radius:3px;padding:16px 20px;margin-bottom:24px;box-shadow:0 1px 1px rgba(9,30,66,.25)}
h2{font-size:16px;margin-top:0}
table{width:100%;border-collapse:collapse;font-size:14px}
th{text-align:left;color:#5e6c84;font-size:12px;text-transform:uppercase;border-bottom:2px solid #dfe1e6;padding:8px}
td{padding:8px;border-bottom:1px solid #ebecf0;vertical-align:top}
.badge{color:#fff;padding:2px 8px;border-radius:3px;font-size:11px;font-weight:600}
.status{background:#e3fcef;color:#006644;padding:2px 6px;border-radius:3px;font-size:11px;font-weight:700}
.lbl{background:#dfe1e6;padding:1px 6px;border-radius:3px;font-size:11px}
.key{color:#0052cc}a{color:#0052cc;text-decoration:none}
</style></head><body><div class="wrap">
<h1>Weekly Work Report</h1>
<div class="sub">${esc(repo)} &middot; ${fmt(since.toISOString())} to ${fmt(until.toISOString())}${
    authorFilter ? ` &middot; Assignee @${esc(authorFilter)}` : ""
  }</div>
<div class="tiles">
${tile(s.commits, "Commits")}${tile(s.prs, "Merged PRs")}${tile(s.contributors, "Contributors")}
${tile(s.tickets, "Tickets")}${tile(s.stories, "Stories")}${tile(s.bugs, "Bugs")}${tile(s.tasks, "Tasks")}
</div>
<section><h2>Done: Merged Pull Requests</h2>
<table><tr><th>Key</th><th>Summary</th><th>Assignee</th><th>Labels</th><th>Status</th><th>Resolved</th></tr>
${prRows || '<tr><td colspan="6">No merged pull requests.</td></tr>'}</table></section>
<section><h2>Activity Log</h2>
<table><tr><th>Type</th><th>Ticket</th><th>Summary</th><th>Assignee</th><th>Commit</th><th>Date</th></tr>
${commitRows || '<tr><td colspan="6">No commits.</td></tr>'}</table></section>
</div></body></html>`;
}

export async function main(): Promise<void> {
  const token = process.env.GITHUB_TOKEN;
  const repo = process.env.GITHUB_REPOSITORY;
  const days = Number(process.env.REPORT_DAYS || 7);
  const authorFilter = (process.env.REPORT_AUTHOR || "").trim();
  const targets = (process.env.REPORT_TARGETS || "github")
    .split(",")
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);

  if (!token || !repo) {
    console.error("GITHUB_TOKEN and GITHUB_REPOSITORY are required.");
    process.exit(1);
  }

  const until = new Date();
  const since = new Date(until.getTime() - days * 86_400_000);

  const [commits, prs] = await Promise.all([
    getCommits(token, repo, since, until, authorFilter),
    getMergedPRs(token, repo, since, authorFilter),
  ]);
  const docMarkdown = toMarkdown(repo, since, until, authorFilter, commits, prs);
  const summary = summaryLines(since, until, commits, prs);

  writeFileSync("report.md", docMarkdown);
  writeFileSync("report.html", toHtml(repo, since, until, authorFilter, commits, prs));
  writeFileSync("summary.md", summary.md);
  console.log(`Report written: ${commits.length} commits, ${prs.length} merged PRs.`);

  const periodLabel = `${fmt(since.toISOString())}_${fmt(until.toISOString())}`;
  const payload: Payload = {
    repo,
    periodLabel,
    docTitle: `Weekly Work Report - ${repo} - ${fmt(until.toISOString())}`,
    docMarkdown,
    docHtml: toFragmentHtml(repo, since, until, commits, prs),
    summaryTitle: `Weekly Summary - ${repo} - ${fmt(until.toISOString())}`,
    summaryMarkdown: summary.md,
    summaryHtml: summary.html,
    health: health(stats(commits, prs)),
  };

  const jobs: { name: string; run: () => Promise<string[]> }[] = [];
  if (targets.includes("linear")) jobs.push({ name: "linear", run: () => publishLinear(payload) });
  if (targets.includes("plane")) jobs.push({ name: "plane", run: () => publishPlane(payload) });

  const results = await Promise.allSettled(jobs.map((j) => j.run()));
  let failed = false;
  results.forEach((r, i) => {
    if (r.status === "fulfilled") r.value.forEach((l) => console.log(`[${jobs[i].name}] ${l}`));
    else {
      failed = true;
      console.error(`[${jobs[i].name}] FAILED:`, r.reason);
    }
  });
  if (failed) process.exit(1);
}

function isDirectRun(): boolean {
  const entry = process.argv[1];
  if (!entry) return false;
  try {
    return import.meta.url === pathToFileURL(entry).href;
  } catch {
    return false;
  }
}

if (isDirectRun()) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
