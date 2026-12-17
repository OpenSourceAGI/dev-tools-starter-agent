import { createResolver } from "./resolve.js";

/**
 * Generate the centered HTML badge block from a config object.
 * @param {{ repo: string, items: Array<string | Record<string, unknown>>, presets?: Record<string, object> }} cfg
 * @returns {{ html: string, lines: string[], resolver: ReturnType<typeof createResolver> }}
 */
export function generate(cfg) {
  if (!Array.isArray(cfg.items)) {
    throw new Error("config.items must be an array");
  }
  const resolver = createResolver(cfg);
  const lines = cfg.items.map(resolver.render).filter(Boolean).map((l) => "  " + l);
  const html = `<p align="center">\n${lines.join("\n")}\n</p>\n`;
  return { html, lines, resolver };
}
