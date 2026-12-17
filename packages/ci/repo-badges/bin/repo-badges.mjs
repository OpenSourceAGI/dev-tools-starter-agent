#!/usr/bin/env node
/**
 * CLI: repo-badges [config.json] [out.html]
 *
 * Reads a JSON badge config and writes a centered HTML block for READMEs.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { resolve as resolvePath, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { generate, listPresetNames, listTypeNames } from "../src/index.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);

function help() {
  console.log(`repo-badges — JSON-config README badge row generator

Usage:
  repo-badges [config.json] [out.html]
  repo-badges --catalog
  repo-badges --help

Defaults:
  config.json → badges.config.json
  out.html    → badges.html

Config shape:
  {
    "repo": "owner/repo@main",
    "presets": { "mytool": { "label": "My Tool", "color": "blue", "logo": "javascript" } },
    "items": [ "nextjs", { "docs": "https://example.com/docs" }, "br", "stars" ]
  }

Inference:
  - plain string → built-in type, preset, or guessed logo slug
  - { "docs": "url" } → preset with href
  - field overrides (label, color, logo, …)
  - "!name" or { "off": true } → skip
  - "br" → row break
`);
}

if (args.includes("-h") || args.includes("--help")) {
  help();
  process.exit(0);
}

if (args.includes("--catalog") || args.includes("--list")) {
  console.log("## Built-in presets\n");
  for (const name of listPresetNames()) console.log(`- ${name}`);
  console.log("\n## Built-in types (repo-aware)\n");
  for (const name of listTypeNames()) console.log(`- ${name}`);
  console.log(
    `\nFull catalog: ${join(__dirname, "..", "docs", "CATALOG.md")}`,
  );
  process.exit(0);
}

const cfgPath = resolvePath(args[0] || "badges.config.json");
const outPath = resolvePath(args[1] || "badges.html");

let cfg;
try {
  cfg = JSON.parse(readFileSync(cfgPath, "utf8"));
} catch (err) {
  console.error(`Failed to read ${cfgPath}: ${err.message}`);
  process.exit(1);
}

try {
  const { html, lines } = generate(cfg);
  writeFileSync(outPath, html);
  console.log(`Wrote ${outPath} (${lines.length} items)`);
} catch (err) {
  console.error(err.message || err);
  process.exit(1);
}
