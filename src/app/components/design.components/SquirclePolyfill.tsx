"use client";

import { useEffect } from "react";

/* Squircle corners for browsers without CSS corner-shape (Safari, Firefox).
   Every element with a border-radius gets a squircle clip-path, and its border
   is redrawn along that shape. Browsers with corner-shape are left alone.
   Limit: clip-path cuts off box-shadow and outside outlines on those elements,
   except in a SHADOW_BOX. */

const STEPS = 12; // straight pieces per corner: smooth to the eye at card sizes
const SHADOW_BOX = "[data-squircle-shadow]"; // box around a clipped element: stays round and casts the shadow (TILE_LINK in PortfolioCard)
const ROUND = 0.54; // a round corner this much smaller runs through the middle of the squircle corner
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
          !el.matches(SHADOW_BOX) &&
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
        if (bw > 0 && cs.borderTopStyle !== "none") {
          // light edge top-left like the CSS border
          const svg =
            `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">` +
            `<linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
            `<stop offset="0" style="stop-color:${cs.borderTopColor}"/>` +
            `<stop offset="1" style="stop-color:${cs.borderBottomColor}"/>` +
            `</linearGradient>` +
            // dashed: a dashed line through the middle of the border. Else: the ring between the outer and inner squircle
            (cs.borderTopStyle === "dashed"
              ? `<path fill="none" stroke="url(#g)" stroke-width="${bw}" stroke-dasharray="${bw * 3} ${bw * 2}" d="${squirclePath(w, h, radii, bw / 2)}"/>`
              : `<path fill="url(#g)" fill-rule="evenodd" d="${outer}${squirclePath(w, h, radii, bw)}"/>`) +
            `</svg>`;
          borderImage = `url("data:image/svg+xml,${encodeURIComponent(svg)}") ${bw} fill / ${bw}px`;
        }
        jobs.push(() => {
          el.setAttribute(ATTR, "");
          // inline + important beats every stylesheet rule, so the round corner cannot paint the background
          el.style.setProperty("border-radius", "0", "important");
          el.style.clipPath = `path("${outer}")`;
          el.style.borderImage = borderImage;
          // the box around it casts the shadow: its round corners must follow this squircle as closely as round can
          const shadowBox = el.parentElement?.matches(SHADOW_BOX) ? el.parentElement : null;
          if (shadowBox) shadowBox.style.borderRadius = radii.map((v) => `${v * ROUND}px`).join(" ");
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
