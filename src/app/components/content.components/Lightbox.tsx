"use client";

import { useEffect, useRef } from "react";
import PhotoSwipeLightbox from "photoswipe/lightbox";
import type { SlideData } from "photoswipe";
import PhotoSwipeDynamicCaption from "photoswipe-dynamic-caption-plugin";
import PhotoSwipeDeepZoom from "photoswipe-deep-zoom-plugin";
import "photoswipe/style.css";
import "photoswipe-dynamic-caption-plugin/photoswipe-dynamic-caption-plugin.css";
import imageSizes from "@/data/image-sizes.json"; // made by scripts/make-tiles.mjs
import imageCaptions from "@/data/captions.json"; // per-image title + text; missing = page caption

/* Lightbox: PhotoSwipe (https://photoswipe.com) with
   - dynamic caption plugin: caption beside or below the image, whichever fits
   - tiled deep zoom plugin: full-resolution tiles from public/tiles/ load when zooming in
   - custom content: an asset that is not an image (e.g. an artifact URL) opens as an iframe slide
   Usage: const openLightbox = useLightbox(assets, caption); openLightbox(index); */

// Primary image width: a Next.js default image size, sharp enough for phones and laptops.
// Zooming past it loads the full-resolution tiles.
const PRIMARY_WIDTH = 1080;

// Page slides (iframes) get a laptop-sized window. PhotoSwipe then scales and centres
// them like an image, and the caption plugin can place the caption beside or below
// them instead of over them. The page scrolls inside the window.
const PAGE_SLIDE_SIZE = { width: 1600, height: 1000 };

// Zoom inside page slides (CSS zoom on the page, so it reflows and still scrolls).
const PAGE_ZOOM = { step: 0.25, min: 0.5, max: 3 };

// An image is "tall" (e.g. a full landing-page screenshot) when fitting it on screen
// shows it at a third of its width-filling size or less. Tall images open filling the
// width (caption beside them), at their top, and the mouse wheel scrolls them.
const TALL_IMAGE_RATIO = 3;

function isTall(zoomLevels: { fit: number; fill: number }) {
  return zoomLevels.fill / zoomLevels.fit >= TALL_IMAGE_RATIO;
}

// the deep zoom plugin's zoom buttons; they zoom images, so page slides hide them
const IMAGE_ZOOM_BUTTONS = ["incrementalZoomIn", "incrementalZoomOut", "zoomToStart"];

const sizes: Record<string, { width: number; height: number }> = imageSizes;

function escapeAttr(value: string) {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

// live: optional page (e.g. an interactive diagram) shown in the lightbox instead of the screenshot
export const captions: Record<string, { title: string; text: string; live?: string }> = imageCaptions;

function toSlide(src: string, pageCaption: string): SlideData {
  const rich = captions[src];
  const caption = rich ? `${rich.title}. ${rich.text}` : pageCaption; // plain text, for alt
  const captionHtml = rich
    ? `<strong>${escapeAttr(rich.title)}</strong><br>${escapeAttr(rich.text)}`
    : escapeAttr(pageCaption);
  const size = sizes[src];
  const page = rich?.live ?? (size ? undefined : src);
  if (page) {
    // custom content: a page, not an image, shown inside the lightbox
    return {
      html: `<iframe src="${escapeAttr(page)}" title="${escapeAttr(caption)}" class="size-full rounded-lg border-0 bg-white"></iframe>`,
      ...PAGE_SLIDE_SIZE,
      alt: caption,
      captionHtml,
      page,
    };
  }
  const scale = Math.min(1, PRIMARY_WIDTH / size.width);
  return {
    src:
      scale < 1
        ? `/_next/image?url=${encodeURIComponent(src)}&w=${PRIMARY_WIDTH}&q=75`
        : src,
    width: Math.round(size.width * scale),
    height: Math.round(size.height * scale),
    alt: caption,
    captionHtml,
    original: src,
    tileType: "deepzoom",
    tileUrl: `/tiles${src.replace(/\.\w+$/, "")}_files/{z}/{x}_{y}.jpeg`,
    maxWidth: size.width,
    maxHeight: size.height,
  };
}

export function useLightbox(assets: string[], caption: string) {
  const lightboxRef = useRef<PhotoSwipeLightbox | null>(null);

  useEffect(() => {
    const lightbox = new PhotoSwipeLightbox({
      dataSource: assets.map((src) => toSlide(src, caption)),
      pswpModule: () => import("photoswipe"),
      // recommended by the deep zoom plugin
      allowPanToNext: false,
      wheelToZoom: true,
      zoom: false,
      // see-through, blurred background (styles: .pswp--blur in globals.css)
      bgOpacity: 0.6,
      mainClass: "pswp--blur",
      // tall images start at full width (the caption plugin then makes room for the caption).
      // Phones (same 600px breakpoint as paddingFn) start filled too: a fitted image is a thin strip there.
      initialZoomLevel: (zoomLevels) =>
        isTall(zoomLevels) || window.innerWidth < 600 ? zoomLevels.fill : zoomLevels.fit,
      // space around the image so it sits clear of the top bar and arrows
      // (pattern from the dynamic caption plugin's README). Phones (under the
      // plugin's 600px mobile breakpoint) keep the full screen.
      paddingFn: (viewportSize) =>
        viewportSize.x < 600
          ? { top: 0, bottom: 0, left: 0, right: 0 }
          : { top: 60, bottom: 60, left: 70, right: 70 },
    });

    new PhotoSwipeDynamicCaption(lightbox, {
      type: "auto",
      captionContent: (slide) => slide.data.captionHtml ??slide.data.alt ?? "",
    });
    new PhotoSwipeDeepZoom(lightbox, { tileSize: 256 }); // matches scripts/make-tiles.mjs

    // top-bar link buttons; each shows only on slides that have its link
    // (download: images, as the old viewer had; open in new tab: page slides)
    const linkButtons = [
      {
        name: "download-button",
        title: "Download",
        icon: "M20.5 14.3 17.1 18V10h-2.2v7.9l-3.4-3.6L10 16l6 6.1 6-6.1ZM23 23H9v2h14Z",
        linkKey: "original",
        download: true,
      },
      {
        name: "open-in-new-tab-button",
        title: "Open in new tab",
        icon: "M18 9v2h3.6l-7.3 7.3 1.4 1.4 7.3-7.3V16h2V9ZM21 21H11V11h5V9h-5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5h-2Z",
        linkKey: "page",
        download: false,
      },
    ];
    lightbox.on("uiRegister", () => {
      for (const button of linkButtons) {
        lightbox.pswp?.ui?.registerElement({
          name: button.name,
          order: 8,
          isButton: true,
          tagName: "a",
          title: button.title,
          html: {
            isCustomSVG: true,
            inner: `<path d="${button.icon}" id="pswp__icn-${button.name}"/>`,
            outlineID: `pswp__icn-${button.name}`,
          },
          onInit: (el, pswp) => {
            if (button.download) el.setAttribute("download", "");
            el.setAttribute("target", "_blank");
            el.setAttribute("rel", "noopener");
            const update = () => {
              const link = pswp.currSlide?.data[button.linkKey] as string | undefined;
              el.toggleAttribute("hidden", !link);
              if (link) el.setAttribute("href", link);
            };
            pswp.on("change", update);
            update();
          },
        });
      }

      // page slides: zoom out / in inside the page, with the deep zoom plugin's icons
      const zoomIcon =
        '<path d="M17.426 19.926a6 6 0 1 1 1.5-1.5L23 22.5 21.5 24l-4.074-4.074z" id="pswp__icn-page-zoom"/><path fill="currentColor" d="M11 16v-2h6v2z"/>';
      const pageZoomButtons = [
        { name: "page-zoom-out-button", title: "Zoom out", order: 9, step: -PAGE_ZOOM.step, icon: zoomIcon },
        {
          name: "page-zoom-in-button",
          title: "Zoom in",
          order: 10,
          step: PAGE_ZOOM.step,
          icon: `${zoomIcon}<path fill="currentColor" d="M13 12h2v6h-2z"/>`,
        },
      ];
      for (const button of pageZoomButtons) {
        lightbox.pswp?.ui?.registerElement({
          name: button.name,
          order: button.order,
          isButton: true,
          title: button.title,
          html: { isCustomSVG: true, inner: button.icon, outlineID: "pswp__icn-page-zoom" },
          onClick: (_event, _el, pswp) => {
            const page = pswp.currSlide?.content.element?.querySelector("iframe")
              ?.contentDocument?.documentElement;
            if (!page) return;
            const zoom = Number(page.style.zoom) || 1;
            page.style.zoom = String(
              Math.min(PAGE_ZOOM.max, Math.max(PAGE_ZOOM.min, zoom + button.step)),
            );
          },
          onInit: (el, pswp) => {
            const update = () => el.toggleAttribute("hidden", !pswp.currSlide?.data.page);
            pswp.on("change", update);
            update();
          },
        });
      }
      // hide the image zoom buttons on page slides
      const pswp = lightbox.pswp;
      const updateImageZoomButtons = () => {
        const isPage = Boolean(pswp?.currSlide?.data.page);
        for (const name of IMAGE_ZOOM_BUTTONS) {
          pswp?.element
            ?.querySelector(`.pswp__button--${name}`)
            ?.toggleAttribute("hidden", isPage);
        }
      };
      pswp?.on("change", updateImageZoomButtons);
      pswp?.on("afterInit", updateImageZoomButtons);

      // tall images: "scroll down" hint, shown until the bottom is reached
      lightbox.pswp?.ui?.registerElement({
        name: "scroll-hint",
        appendTo: "root",
        html: '<span id="lightbox-scroll-hint">Scroll down <span aria-hidden="true">↓</span></span>',
        onInit: (el, pswp) => {
          const update = () => {
            const slide = pswp.currSlide;
            const canScrollDown =
              !!slide && isTall(slide.zoomLevels) && slide.pan.y > slide.bounds.max.y + 1;
            el.toggleAttribute("hidden", !canScrollDown);
          };
          pswp.on("change", update);
          pswp.on("zoomPanUpdate", update);
          update();
        },
      });
    });

    // tall images: the mouse wheel scrolls (ctrl + wheel still zooms)
    lightbox.on("change", () => {
      const pswp = lightbox.pswp;
      if (pswp?.currSlide) pswp.options.wheelToZoom = !isTall(pswp.currSlide.zoomLevels);
    });

    // tall images start at their top, with the caption beside that top
    // (pan bounds: min.y is the top edge, max.y the bottom edge)
    lightbox.on("initialZoomPan", ({ slide }) => {
      if (!isTall(slide.zoomLevels)) return;
      slide.pan.y = slide.bounds.min.y;
      // the caption plugin places an aside caption at the image's centred top, which is
      // above the screen for a tall image; move it to the image's real top
      const captionEl = slide.holderElement?.querySelector<HTMLElement>(
        ".pswp__dynamic-caption--aside",
      );
      if (captionEl) captionEl.style.top = `${slide.bounds.min.y}px`;
    });

    lightbox.init();
    lightboxRef.current = lightbox;
    return () => {
      lightbox.destroy();
      lightboxRef.current = null;
    };
  }, [assets, caption]);

  return (index: number) => lightboxRef.current?.loadAndOpen(index);
}

/* Alternative kept in case PhotoSwipe is dropped: yet-another-react-lightbox
   (npm i yet-another-react-lightbox). Zoom and click-outside-to-close are off by default.

import Lightbox from "yet-another-react-lightbox";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import "yet-another-react-lightbox/styles.css";

const [index, setIndex] = useState(-1);
<Lightbox
  open={index >= 0}
  index={index}
  close={() => setIndex(-1)}
  slides={assets.map((src) => ({ src }))}
  plugins={[Zoom]}
  controller={{ closeOnBackdropClick: true }}
/>
*/
