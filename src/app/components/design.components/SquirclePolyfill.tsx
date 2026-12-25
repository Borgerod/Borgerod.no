"use client";

import { useEffect } from "react";

/* Squircle corners for browsers without CSS corner-shape (Safari, Firefox).
   Every element with a border-radius gets a squircle clip-path, and its border
   is redrawn along that shape. Browsers with corner-shape are left alone.
   Limit: clip-path cuts off box-shadow and outside outlines on those elements. */

const STEPS = 12; // straight pieces per corner: smooth to the eye at card sizes
const SOFT_EDGE = "#project-display"; // inside this card: keep shadows and redraw the outline (see softClip)
const REACH = 100; // px kept visible around the box for shadows: the biggest site shadow (shadow-2xl) reaches about 75px
const ATTR = "data-squircle"; // marks an element whose round corner we switched off

type Radii = [number, number, number, number]; // tl, tr, br, bl

/** Path of a squircle box (superellipse, power 4: same curve as corner-shape: squircle). */
function squirclePath(w: number, h: number, radii: Radii, inset: number) {
  const r = radii.map((v) => Math.max(0, v - inset));
  const corners = [
    { cx: inset + r[0], cy: inset + r[0], sx: -1, sy: -1, r: r[0], back: false },
    { cx: w - inset - r[1], cy: inset + r[1], sx: 1, sy: -1, r: r[1], back: true },
    { cx: w - inset - r[2], cy: h - inset - r[2], sx: 1, sy: 1, r: r[2], back: false },
    { cx: inset + r[3], cy: h - inset - r[3], sx: -1, sy: 1, r: r[3], back: true },
  ];
  const points: string[] = [];
  for (const c of corners) {
    for (let i = 0; i <= STEPS; i++) {
      const t = ((c.back ? STEPS - i : i) / STEPS) * (Math.PI / 2);
      const x = c.cx + c.sx * c.r * Math.sqrt(Math.cos(t));
      const y = c.cy + c.sy * c.r * Math.sqrt(Math.sin(t));
      points.push(`${x.toFixed(2)} ${y.toFixed(2)}`);
    }
  }
  return `M${points.join("L")}Z`;
}

/** Corner sizes in px, shrunk to fit the box the same way border-radius does. */
function readRadii(cs: CSSStyleDeclaration, w: number, h: number): Radii {
  const px = (value: string) => {
    const first = value.split(" ")[0];
    return first.endsWith("%") ? (parseFloat(first) / 100) * w : parseFloat(first);
  };
  const r: Radii = [
    px(cs.borderTopLeftRadius),
    px(cs.borderTopRightRadius),
    px(cs.borderBottomRightRadius),
    px(cs.borderBottomLeftRadius),
  ];
  const fit = Math.min(
    1,
    w / (r[0] + r[1]),
    w / (r[3] + r[2]),
    h / (r[0] + r[3]),
    h / (r[1] + r[2]),
  );
  return r.map((v) => v * fit) as Radii;
}

/** Any CSS colour (also color-mix results like color(srgb ...)) as plain rgba(), which an SVG image always understands. */
const rgbaCache = new Map<string, string>();
function toRgba(color: string) {
  const cached = rgbaCache.get(color);
  if (cached) return cached;
  const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  if (!ctx) return color; // no canvas: use the colour as it is
  ctx.canvas.width = ctx.canvas.height = 1;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
  const rgba = `rgba(${r},${g},${b},${(a / 255).toFixed(3)})`;
  rgbaCache.set(color, rgba);
  return rgba;
}

/** Clip that cuts only the four corner slivers inside the box, so shadows outside the box stay visible.
    Outer box clockwise, box counter-clockwise (a hole), squircle clockwise (fills the hole again). */
function softClip(w: number, h: number, squircle: string) {
  return (
    `M${-REACH} ${-REACH}L${w + REACH} ${-REACH}L${w + REACH} ${h + REACH}L${-REACH} ${h + REACH}Z` +
    `M0 0L0 ${h}L${w} ${h}L${w} 0Z${squircle}`
  );
}

function clear(el: HTMLElement) {
  el.style.clipPath = "";
  el.style.borderImage = "";
}

export default function SquirclePolyfill() {
  useEffect(() => {
    if (CSS.supports("corner-shape", "squircle")) return;

    let frame = 0;
    const sizes = new ResizeObserver(() => schedule());

    function update() {
      frame = 0;
      const all = Array.from(document.body.querySelectorAll<HTMLElement>("*"));
      // attribute off first, so the real border-radius can be read
      for (const el of all) {
        if (!el.hasAttribute(ATTR)) continue;
        el.removeAttribute(ATTR);
        el.style.removeProperty("border-radius");
        el.style.removeProperty("outline");
      }

      const jobs: (() => void)[] = [];
      for (const el of all) {
        if (!(el instanceof HTMLElement)) continue;
        const cs = getComputedStyle(el);
        const w = el.offsetWidth;
        const h = el.offsetHeight;
        const round = cs.getPropertyValue("--squircle").trim() === "0"; // rounded-full
        const hasRadius =
          !round &&
          [
            cs.borderTopLeftRadius,
            cs.borderTopRightRadius,
            cs.borderBottomRightRadius,
            cs.borderBottomLeftRadius,
          ].some((v) => parseFloat(v) > 0);
        // watch every rounded element, also while empty or hidden (image not loaded, card not open yet)
        if (hasRadius) sizes.observe(el);
        const radii = hasRadius && w && h ? readRadii(cs, w, h) : null;
        if (!radii || !radii.some((v) => v > 0)) {
          jobs.push(() => clear(el));
          continue;
        }
        const outer = squirclePath(w, h, radii, 0);
        const bw = parseFloat(cs.borderTopWidth);
        let borderImage = "";
        let clip = outer;
        let hideOutline = false;
        // portfolio buttons (links) get the exact squircle clip: their shadow then comes from the grid's
        // drop-shadow, which follows the clipped shape exactly
        const soft = false && !!el.closest(SOFT_EDGE); // ponytail: special path off, everything uses the card code; delete it if this stays
        try {
          // soft elements: colours go through toRgba (an SVG image may not understand color-mix results)
          const col = (c: string) => (soft ? toRgba(c) : c);
          if (bw > 0 && cs.borderTopStyle !== "none") {
            // ring between the outer and inner squircle, light edge top-left like the CSS border
            let outline = "";
            const ow = soft && cs.outlineStyle !== "none" ? parseFloat(cs.outlineWidth) : 0;
            const oo = parseFloat(cs.outlineOffset);
            if (ow > 0 && oo < 0) {
              // outline drawn inside the box (the glass look): redraw it along the squircle too
              hideOutline = true;
              outline = `<path fill="${col(cs.outlineColor)}" fill-rule="evenodd" d="${squirclePath(w, h, radii, Math.max(0, -oo - ow))}${squirclePath(w, h, radii, -oo)}"/>`;
            }
            const svg =
              `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">` +
              `<linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
              `<stop offset="0" style="stop-color:${col(cs.borderTopColor)}"/>` +
              `<stop offset="1" style="stop-color:${col(cs.borderBottomColor)}"/>` +
              `</linearGradient>` +
              // dashed: a dashed line through the middle of the border. Else: the full ring
              (cs.borderTopStyle === "dashed"
                ? `<path fill="none" stroke="url(#g)" stroke-width="${bw}" stroke-dasharray="${bw * 3} ${bw * 2}" d="${squirclePath(w, h, radii, bw / 2)}"/>`
                : `<path fill="url(#g)" fill-rule="evenodd" d="${outer}${squirclePath(w, h, radii, bw)}"/>`) +
              outline +
              `</svg>`;
            borderImage = `url("data:image/svg+xml,${encodeURIComponent(svg)}") ${bw} fill / ${bw}px`;
          }
          if (soft) {
            const wide = softClip(w, h, outer);
            if (CSS.supports("clip-path", `path("${wide}")`)) clip = wide; // else keep the plain squircle clip
          }
        } catch {
          // whatever fails above, the element still gets its plain squircle clip
          clip = outer;
          borderImage = "";
          hideOutline = false;
        }
        jobs.push(() => {
          el.setAttribute(ATTR, "");
          // inline + important beats every stylesheet rule, so the round corner cannot paint the background
          // soft elements keep a round corner of half the size: it fully covers the squircle (so the clip still
          // shapes the fill) and the shadow and lit edge bend around the corner instead of staying square
          el.style.setProperty(
            "border-radius",
            // 0.54: biggest round corner that still covers the squircle (at 45°: 0.414·R ≤ 0.225·r)
            soft ? radii.map((v) => `${v * 0.54}px`).join(" ") : "0",
            "important",
          );
          if (hideOutline) el.style.setProperty("outline", "none", "important");
          el.style.clipPath = `path("${clip}")`;
          el.style.borderImage = borderImage;
        });
      }
      for (const job of jobs) job();
      dom.takeRecords(); // our own writes must not trigger another scan
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    // ponytail: full rescan on every DOM or size change; scan only changed nodes if it gets slow
    const dom = new MutationObserver(schedule);
    dom.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class", "hidden", "open", "aria-expanded", "data-expanded", "data-state"],
    });
    window.addEventListener("resize", schedule);
    document.fonts?.ready.then(schedule); // text width changes box sizes
    schedule();

    return () => {
      cancelAnimationFrame(frame);
      dom.disconnect();
      sizes.disconnect();
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return null;
}
