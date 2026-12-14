# Weekly Work Report: Setup

The workflow runs every Monday at 16:00 UTC. It collects commits and merged PRs
from this repo, builds a report, and publishes it to the targets in `REPORT_TARGETS`.

Where to set values: **Repo → Settings → Secrets and variables → Actions**.
Keys go under *Secrets*. IDs and slugs go under *Variables*.

## 1. Choose targets

Create a repository variable `REPORT_TARGETS` with a comma list:

- `github` (opens an issue; the default)
- `linear`
- `plane`
- Example: `github,linear`

## 2a. Linear setup

1. In Linear, open **Settings → Account → Security & access → Personal API keys** and create a key.
2. Add it as secret `LINEAR_API_KEY`.
3. Find your project UUID:

   ```bash
   curl -s https://api.linear.app/graphql \
     -H "Content-Type: application/json" \
     -H "Authorization: $LINEAR_API_KEY" \
     -d '{"query":"{ projects { nodes { id name } } }"}'
   ```

4. Add the UUID as variable `LINEAR_PROJECT_ID`.

Linear personal API keys go in the `Authorization` header with **no** `Bearer` prefix.

Result: a Document in the project (the full report) and a Project Update (the short summary with a health status).

Health rule: `offTrack` if there were no commits, `atRisk` if bug commits outnumber all other commits, otherwise `onTrack`.

## 2b. Plane setup

1. In Plane, open **Workspace settings → API tokens** and create a token.
2. Add it as secret `PLANE_API_KEY`.
3. Add variable `PLANE_WORKSPACE_SLUG`. This is the slug in your URL: `app.plane.so/<slug>/`.
4. Add variable `PLANE_PROJECT_ID`. Get it from the API:

   ```bash
   curl -s -H "X-API-Key: $PLANE_API_KEY" \
     https://api.plane.so/api/v1/workspaces/<slug>/projects/
   ```

5. Self-hosted only: add variable `PLANE_BASE_URL` (for example `https://plane.example.com`).

Result: a Project Page (the full report) and a Work Item (the short summary).

## 3. Test

Go to **Actions → Weekly Work Report → Run workflow**. Set `targets` to `linear`, `plane`, or both.
Each target runs independently, so one failure doesn't block the other.
The run still fails if any target errors.

## Troubleshooting

- Linear `401`: check that you did not add `Bearer` and that the key hasn't been revoked.
- Linear "project not found": use the UUID, not the project name.
- Plane `401/403`: check the token and its scopes (pages need write access).
- Plane `404` on pages: some self-hosted versions don't expose the Pages API. Use Plane Cloud or a newer release.

## Free-tier comparison

| | Linear Free | Plane Free |
|---|---|---|
| Price | $0 | $0 per seat |
| Members | Unlimited  [aistackguides](https://aistackguides.com/blog/linear-pricing-2026) | Up to 12 users  [plane](https://plane.so/pricing) |
| Teams or projects | 2 teams  [aistackguides](https://aistackguides.com/blog/linear-pricing-2026) | Projects, cycles, modules, and pages are all included  [plane](https://plane.so/pricing) |
| Issue cap | 250 issues; archived issues don't count  [aistackguides](https://aistackguides.com/blog/linear-pricing-2026) | No work-item cap appears on the pricing comparison I retrieved |
| File uploads | 10MB per file  [aistackguides](https://aistackguides.com/blog/linear-pricing-2026) | Not stated in what I retrieved |
| Docs | Documents (used by this script) | Project Pages; page versions and exports are tiered, and Free is the most limited  [plane](https://plane.so/pricing) |
| Roles and guests | All users are admins  [techpresso](https://techpresso.co/reviews/linear-review) | Basic roles; limited guests  [plane](https://plane.so/pricing) |
| First paid tier | Basic at $10 per seat  [tooltrim](https://tooltrim.com/en/tool/linear/pricing) | Pro at $6 per seat; Business at $13  [stack-based](https://www.stack-based.com/tools/plane) |
| Self-hosting | No | Yes. The Community edition is AGPL-3.0, with no seat cap per one third-party writeup  [aiforyou](https://aiforyou.vn/blog/plane-free-open-source-project-management-platform-for-cost-effective-enterprise) |
| API style | GraphQL with personal API keys  [linear](https://linear.app/developers/graphql) | REST with an `X-API-Key` header  [developers.plane](https://developers.plane.so/api-reference/introduction) |

Linear's free tier is limited by issue count. A team that creates issues steadily can pass 250 active ones within weeks. Plane's free tier is limited by headcount, at 12 users. Plane's cloud pricing page doesn't show a work-item cap. [sanplex](https://www.sanplex.com/blog/Linear-Pricing-2026)

This pipeline writes only one document and one summary per week, so neither cap will matter for it. The summary adds one Plane work item per week, or no extra issue at all in Linear, because the Project Update isn't an issue.

## Caveats

- I couldn't confirm from the documentation whether Linear's Project Updates or Plane's API tokens are restricted on free plans. Run one manual test to find out.
- Plane's Pages API works on cloud. Users report it missing or returning 400 on some self-hosted releases (v1.3.0 and v1.3.1). [developers.plane](https://developers.plane.so/api-reference/page/add-project-page)
- Plane's work-item create path follows the documented `/work-items/` URL pattern. I did not test that endpoint. It is the one most likely to need a small fix. [developers.plane](https://developers.plane.so/api-reference/introduction)
- Linear's `documentCreate` and `projectUpdateCreate` follow its public schema. Project updates accept `onTrack`, `atRisk`, and `offTrack` health values. [withone](https://www.withone.ai/knowledge/linear/conn_mod_def::GJ4vNI7oPyo::jVjNJSGjRuedagdNMKR3rQ)
