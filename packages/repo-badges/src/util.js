/** Escape a value for use inside an HTML double-quoted attribute. */
export const esc = (s) => String(s).replace(/"/g, "&quot;");

/**
 * Encode a shields.io path segment. Literal `-` and `_` are doubled so they
 * survive shields' field separators; spaces become `_`.
 */
export const seg = (s) =>
  encodeURIComponent(String(s).replace(/-/g, "--").replace(/_/g, "__").replace(/ /g, "_"));

/** Normalize a preset / type name: lowercase, strip non-alphanumerics. */
export const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, "");
