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

const sizes: Record<string, { width: number; height: number }> = imageSizes;

function escapeAttr(value: string) {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

// live: optional page (e.g. an interactive diagram) shown in the lightbox instead of the screenshot
const captions: Record<string, { title: string; text: string; live?: string }> = imageCaptions;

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
      html: `<div class="size-full p-4 pt-16 md:p-16"><iframe src="${escapeAttr(page)}" title="${escapeAttr(caption)}" class="size-full rounded-lg border-0 bg-white"></iframe></div>`,
      alt: caption,
      captionHtml,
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
    });

    new PhotoSwipeDynamicCaption(lightbox, {
      type: "auto",
      captionContent: (slide) => slide.data.captionHtml ??slide.data.alt ?? "",
    });
    new PhotoSwipeDeepZoom(lightbox, { tileSize: 256 }); // matches scripts/make-tiles.mjs

    // download button, as the old viewer had
    lightbox.on("uiRegister", () => {
      lightbox.pswp?.ui?.registerElement({
        name: "download-button",
        order: 8,
        isButton: true,
        tagName: "a",
        title: "Download",
        html: {
          isCustomSVG: true,
          inner:
            '<path d="M20.5 14.3 17.1 18V10h-2.2v7.9l-3.4-3.6L10 16l6 6.1 6-6.1ZM23 23H9v2h14Z" id="pswp__icn-download"/>',
          outlineID: "pswp__icn-download",
        },
        onInit: (el, pswp) => {
          el.setAttribute("download", "");
          el.setAttribute("target", "_blank");
          el.setAttribute("rel", "noopener");
          const update = () => {
            const original = pswp.currSlide?.data.original as string | undefined;
            el.toggleAttribute("hidden", !original);
            if (original) el.setAttribute("href", original);
          };
          pswp.on("change", update);
          update();
        },
      });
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
