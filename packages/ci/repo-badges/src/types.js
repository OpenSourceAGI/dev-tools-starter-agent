import { shield } from "./shield.js";

/** Encode an npm package name for shields.io paths (`@scope/name` → `@scope%2Fname`). */
function npmPath(pkg) {
  return String(pkg).replace("/", "%2F");
}

/**
 * Built-in repo-aware / special badge types.
 * Factory closes over github slug + default branch from config.repo.
 *
 * @param {{ slug: string, branch: string, gh: string }} ctx
 */
export function createTypes({ slug, branch, gh }) {
  return {
    img: (o) => ({ src: o.img }),
    shield: (o) => shield({ ...o, label: o.shield }),
    workflow: (o) => ({
      src: `${gh}/actions/workflows/${o.workflow}/badge.svg?branch=${branch}`,
      href: `${gh}/actions/workflows/${o.workflow}`,
      alt: "CI status",
    }),
    discord: (o) => ({
      src: `https://img.shields.io/discord/${o.discord}.svg?label=Chat&logo=Discord&colorB=7289da&style=flat`,
      alt: "Join Discord",
    }),
    uptime: (o) => ({
      src: `https://uptime.betterstack.com/status-badges/v1/monitor/${o.uptime}.svg`,
      alt: "Production uptime",
    }),
    contributors: () => ({
      src: `https://img.shields.io/github/contributors/${slug}`,
      href: `${gh}/graphs/contributors`,
      alt: "Contributors",
    }),
    prs: () => ({
      src: `https://img.shields.io/github/issues-pr/${slug}?logo=github&label=PRs`,
      href: `${gh}/pulls`,
      alt: "Open Pull Requests",
    }),
    "prs-merged": () => ({
      src: `https://img.shields.io/github/issues-pr-closed/${slug}?color=purple&label=PRs%20merged`,
      href: `${gh}/pulls?q=is%3Apr+is%3Aclosed`,
      alt: "Merged Pull Requests",
    }),
    issues: () => ({
      src: `https://img.shields.io/github/issues/${slug}`,
      href: `${gh}/issues`,
      alt: "Open Issues",
    }),
    stars: () => ({
      src: `https://img.shields.io/github/stars/${slug}?style=social`,
      href: gh,
      alt: "GitHub stars",
    }),
    forks: () => ({
      src: `https://img.shields.io/github/forks/${slug}?style=social`,
      href: `${gh}/fork`,
      alt: "GitHub forks",
    }),
    license: () => ({
      src: `https://img.shields.io/github/license/${slug}`,
      href: `${gh}/blob/${branch}/LICENSE`,
      alt: "License",
    }),
    discussions: () => ({
      src: `https://img.shields.io/github/discussions/${slug}`,
      href: `${gh}/discussions`,
      alt: "Discussions",
    }),
    "last-commit": () => ({
      src: `https://img.shields.io/github/last-commit/${slug}.svg`,
      href: `${gh}/commits/${branch}/`,
      alt: "GitHub last commit",
    }),
    activity: () => ({
      src: `https://img.shields.io/github/commit-activity/m/${slug}`,
      href: `${gh}/graphs/contributors`,
      alt: "Commit activity",
    }),
    commits: () => ({
      src: `https://img.shields.io/github/commit-activity/t/${slug}/${branch}?label=commits`,
      href: `${gh}/commits/${branch}/`,
      alt: "GitHub commits",
    }),
    codecov: () => ({
      src: `https://codecov.io/gh/${slug}/graph/badge.svg`,
      href: `https://codecov.io/gh/${slug}`,
      alt: "Coverage",
    }),
    "npm-version": (o) => {
      const pkg = o["npm-version"] || o.package;
      return {
        src: `https://img.shields.io/npm/v/${npmPath(pkg)}`,
        href: `https://www.npmjs.com/package/${pkg}`,
        alt: "npm version",
      };
    },
    "npm-downloads": (o) => {
      const pkg = o["npm-downloads"] || o.package;
      return {
        src: `https://img.shields.io/npm/dm/${npmPath(pkg)}`,
        href: `https://www.npmjs.com/package/${pkg}`,
        alt: "npm downloads",
      };
    },
    deploy: () => ({
      src: "https://deploy.workers.cloudflare.com/button",
      href: `https://deploy.workers.cloudflare.com/?url=${gh}`,
      alt: "Deploy to Cloudflare Workers",
      h: "24px",
    }),
    deepwiki: () => ({
      src: "https://img.shields.io/badge/Ask_DeepWiki-000?logo=github",
      href: `https://deepwiki.com/${slug}`,
      alt: "Ask DeepWiki",
    }),
    welcome: () => ({
      src: "https://img.shields.io/badge/PRs-welcome-brightgreen.svg",
      href: "https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/creating-a-pull-request",
      alt: "PRs welcome",
    }),
    codespaces: () => ({
      src: "https://img.shields.io/badge/Open%20in-GitHub%20Codespaces-black?logo=github",
      href: `https://codespaces.new/${slug}`,
      alt: "Open in GitHub Codespaces",
    }),
  };
}

/** Sorted list of built-in type names. */
export function listTypeNames() {
  return Object.keys(
    createTypes({ slug: "owner/repo", branch: "main", gh: "https://github.com/owner/repo" }),
  ).sort();
}
