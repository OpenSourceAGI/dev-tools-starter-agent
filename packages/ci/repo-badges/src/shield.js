import { seg } from "./util.js";

/**
 * Build a static shields.io badge descriptor.
 * @param {{ label: string, msg?: string, color?: string, logo?: string, logoColor?: string, style?: string, href?: string, alt?: string, h?: string, w?: string }} p
 */
export function shield(p) {
  const q = new URLSearchParams();
  if (p.logo) {
    q.set("logo", p.logo);
    q.set("logoColor", p.logoColor || "white");
  }
  if (p.style) q.set("style", p.style);
  const color = p.color || "blue";
  const path = p.msg
    ? `${seg(p.label)}-${seg(p.msg)}-${seg(color)}`
    : `${seg(p.label)}-${seg(color)}`;
  const qs = q.toString();
  return {
    src: `https://img.shields.io/badge/${path}${qs ? "?" + qs : ""}`,
    href: p.href,
    alt: p.alt || p.label,
    h: p.h,
    w: p.w,
  };
}
