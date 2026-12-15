import { getPresets } from "./presets.js";
import { createTypes } from "./types.js";
import { shield } from "./shield.js";
import { esc, norm } from "./util.js";

/**
 * @typedef {object} BadgeDescriptor
 * @property {string} [src]
 * @property {string} [href]
 * @property {string} [alt]
 * @property {string} [h]
 * @property {string} [w]
 */

/**
 * Parse `owner/repo@branch` from config.repo.
 * @param {string} repo
 */
export function parseRepo(repo) {
  if (!repo || typeof repo !== "string") {
    throw new Error('config.repo is required (e.g. "owner/repo@main")');
  }
  const [slug, branch = "main"] = repo.split("@");
  return { slug, branch, gh: `https://github.com/${slug}` };
}

/**
 * Build a resolver bound to a config (repo + optional custom presets).
 * @param {{ repo: string, presets?: Record<string, object> }} cfg
 */
export function createResolver(cfg) {
  const ctx = parseRepo(cfg.repo);
  const presets = getPresets(cfg.presets || {});
  const types = createTypes(ctx);

  /**
   * Resolve one config item to a badge descriptor, `"br"`, or `null` (off).
   * @param {string | Record<string, unknown>} item
   * @returns {BadgeDescriptor | "br" | null}
   */
  function resolve(item) {
    if (typeof item === "string") {
      if (item.startsWith("!")) return null; // "!name" = off
      if (item === "br") return "br";
      if (types[item]) return types[item]({});
      const key = norm(item);
      // Known preset, else guess: name as label, normalized name as logo
      return shield(presets[key] || { label: item, logo: key });
    }

    if (item.off) return null;
    const key = Object.keys(item).find((k) => types[k] || presets[norm(k)]);
    if (!key) throw new Error(`Unknown badge: ${JSON.stringify(item)}`);

    if (types[key]) {
      const d = types[key](item);
      for (const k of ["href", "alt", "h", "w"]) {
        if (item[k] !== undefined) d[k] = item[k];
      }
      return d;
    }

    // Preset with overrides; a string value is treated as the link
    const base = { ...presets[norm(key)], ...item };
    if (typeof item[key] === "string") base.href = item[key];
    delete base[key];
    return shield(base);
  }

  /**
   * Render one config item to an HTML snippet, or `null` if skipped.
   * @param {string | Record<string, unknown>} item
   * @returns {string | null}
   */
  function render(item) {
    const d = resolve(item);
    if (!d) return null;
    if (d === "br") return "<br />";
    const a = [`src="${esc(d.src)}"`];
    if (d.alt !== undefined) a.push(`alt="${esc(d.alt)}"`);
    if (d.h) a.push(`height="${esc(d.h)}"`);
    if (d.w) a.push(`width="${esc(d.w)}"`);
    const img = `<img ${a.join(" ")} />`;
    return d.href ? `<a href="${esc(d.href)}">${img}</a>` : img;
  }

  return { resolve, render, presets, types, ...ctx };
}

export { shield, norm, esc };
