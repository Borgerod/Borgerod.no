"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Button, Card, cn } from "@heroui/react";
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight } from "@gravity-ui/icons";
import { captions, useLightbox } from "@/app/components/content.components/Lightbox";

/* Gallery: big framed preview (click = lightbox), its caption from captions.json
   beside it with prev/next, and a thumbnail strip below (2 rows, scrolled with chevrons
   or dot pagination; no scrollbar, edges fade out). */

// one look for every gallery nav button (prev/next arrows and thumbnail chevrons)
const NAV_BUTTON = {
  isIconOnly: true,
  variant: "outline",
  className: "bg-glass-white text-foreground",
} as const;

// which page of the thumbnail strip is showing, and how many pages it has (1 page = 1 strip width)
function stripPages(strip: HTMLElement) {
  const { scrollLeft, scrollWidth, clientWidth } = strip;
  const count = Math.ceil(scrollWidth / clientWidth);
  const atEnd = scrollLeft >= scrollWidth - clientWidth - 1;
  return { page: atEnd ? count - 1 : Math.round(scrollLeft / clientWidth), count };
}

export default function PhotoPreview({
  assets,
  caption,
}: {
  assets: string[];
  caption: string;
}) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const openLightbox = useLightbox(assets, caption);
  const stripRef = useRef<HTMLDivElement>(null);
  const [stripPage, setStripPage] = useState(0);
  const [stripPageCount, setStripPageCount] = useState(1);

  // keep the picked thumbnail visible when prev/next moves past the strip's edge
  useEffect(() => {
    stripRef.current?.children[selectedIndex]?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "nearest",
    });
  }, [selectedIndex]);

  // dot pagination follows the strip: page on scroll, page count on resize
  useEffect(() => {
    const strip = stripRef.current;
    if (!strip) return;
    const readPages = () => {
      const { page, count } = stripPages(strip);
      setStripPage(page);
      setStripPageCount(count);
    };
    const observer = new ResizeObserver(readPages);
    observer.observe(strip);
    strip.addEventListener("scroll", readPages, { passive: true });
    return () => {
      observer.disconnect();
      strip.removeEventListener("scroll", readPages);
    };
  }, []);

  const goToStripPage = (page: number) => {
    const strip = stripRef.current;
    strip?.scrollTo({ left: page * strip.clientWidth, behavior: "smooth" });
  };

  const scrollStrip = (direction: number) => {
    const strip = stripRef.current;
    strip?.scrollBy({ left: direction * strip.clientWidth, behavior: "smooth" });
  };

  if (!assets.length) return null; // job without images yet

  const src = assets[selectedIndex];
  const rich = captions[src];
  const step = (by: number) =>
    setSelectedIndex((selectedIndex + by + assets.length) % assets.length);
  const counter = (n: number) => String(n).padStart(2, "0");

  return (
    <section id="photo-gallery" className="flex flex-col gap-4 pt-6">
      <h2 className="section-label">Gallery</h2>
      <div id="photo-gallery-main" className="flex flex-wrap gap-6 items-center">
        <Card
          id="photo-gallery-frame"
          className="flex-[2_1_520px] min-w-0 p-0 gap-0 bg-glass-white border border-glass-gray-2 shadow-none"
        >
          <div aria-hidden className="flex items-center gap-1.5 px-5 py-3 border-b border-glass-gray-2">
            {[0, 1, 2].map((dot) => (
              <span key={dot} className="size-2.5 rounded-full bg-glass-gray-2" />
            ))}
            <span className="ml-3 font-mono text-xs text-secondary truncate">{caption}</span>
          </div>
          <button
            type="button"
            id="main-preview — clicking opens lightbox"
            onClick={() => openLightbox(selectedIndex)}
            className="relative block w-full aspect-video cursor-zoom-in bg-glass-gray-undertone"
          >
            <Image
              src={src}
              alt={rich?.title ?? `${caption} ${selectedIndex + 1}`}
              fill
              preload
              sizes="(min-width: 768px) 720px, 100vw"
              className="object-contain hover:brightness-95 transition"
            />
          </button>
        </Card>
        <figcaption id="photo-gallery-caption" className="flex-[1_1_260px] flex flex-col gap-3">
          <span className="font-mono text-xs text-secondary">
            {counter(selectedIndex + 1)} / {counter(assets.length)}
          </span>
          <h3 className="text-2xl md:text-[28px] font-semibold tracking-tight leading-tight">
            {rich?.title ?? caption}
          </h3>
          {rich?.text && <p className="text-secondary leading-relaxed">{rich.text}</p>}
          {assets.length > 1 && (
            <div id="photo-gallery-arrows" className="flex gap-2 pt-2">
              <Button {...NAV_BUTTON} id="photo-gallery-previous-button" aria-label="Previous image" onPress={() => step(-1)}>
                <ArrowLeft />
              </Button>
              <Button {...NAV_BUTTON} id="photo-gallery-next-button" aria-label="Next image" onPress={() => step(1)}>
                <ArrowRight />
              </Button>
            </div>
          )}
        </figcaption>
      </div>
      {assets.length > 1 && (
        <>
        <div id="thumbnail-strip" className="flex items-center gap-3">
          <Button {...NAV_BUTTON} id="thumbnail-strip-left-button" aria-label="Scroll thumbnails left" onPress={() => scrollStrip(-1)}>
            <ChevronLeft />
          </Button>
          <div
            ref={stripRef}
            id="thumbnail-grid"
            className={cn(
              "flex-1 min-w-0 grid grid-flow-col grid-rows-2 auto-cols-max gap-3 p-1",
              "overflow-x-auto snap-x snap-mandatory scrollbar-hidden mask-x-from-90%",
            )}
          >
            {assets.map((asset, index) => (
              <button
                key={asset}
                type="button"
                id="thumbnail-button"
                aria-label={captions[asset]?.title ?? `Image ${index + 1}`}
                aria-current={index === selectedIndex}
                onClick={() => setSelectedIndex(index)}
                className="block snap-start w-30 md:w-45"
              >
                <Card
                  className={cn(
                    "relative aspect-video p-0 border-2 shadow-none transition",
                    index === selectedIndex
                      ? "border-green-base"
                      : "border-transparent opacity-70 hover:opacity-100",
                  )}
                >
                  <Image src={asset} alt="" fill sizes="200px" className="object-cover object-top-left" />
                </Card>
              </button>
            ))}
          </div>
          <Button {...NAV_BUTTON} id="thumbnail-strip-right-button" aria-label="Scroll thumbnails right" onPress={() => scrollStrip(1)}>
            <ChevronRight />
          </Button>
        </div>
        {stripPageCount > 1 && (
          <div id="thumbnail-pagination" className="flex justify-center gap-2">
            {Array.from({ length: stripPageCount }, (_, page) => (
              <button
                key={page}
                type="button"
                id="thumbnail-pagination-dot"
                aria-label={`Thumbnail page ${page + 1}`}
                aria-current={page === stripPage}
                onClick={() => goToStripPage(page)}
                className={cn(
                  "h-2 rounded-full transition-all",
                  page === stripPage ? "w-6 bg-green-base" : "w-2 bg-glass-gray-2 hover:bg-glass-gray-undertone",
                )}
              />
            ))}
          </div>
        )}
        </>
      )}
    </section>
  );
}
