"use client";

import { Children, ReactNode, useEffect, useRef, useState } from "react";
import { cn } from "@heroui/react";
import { ChevronLeft, ChevronRight } from "@gravity-ui/icons";

/* A strip that scrolls sideways one page (= one strip width) at a time, with dot pagination.
   usePagedStrip + PaginationDots: for a strip with its own layout (e.g. the gallery thumbnails).
   Carousel: the ready-made version, every child is one page. */

// the strip's gap between items (0 when it has none)
function readGap(strip: HTMLElement) {
  return parseFloat(getComputedStyle(strip).columnGap) || 0;
}

// how far the strip scrolls to show the next page: one strip width plus the gap between pages
function pageStep(strip: HTMLElement) {
  return strip.clientWidth + readGap(strip);
}

// which page of the strip is showing, and how many pages it has
function readPages(strip: HTMLElement) {
  const { scrollLeft, scrollWidth, clientWidth } = strip;
  const step = pageStep(strip);
  // 0.02: these widths are rounded to whole pixels, which must not count as an extra page
  const count = Math.ceil((scrollWidth + readGap(strip)) / step - 0.02);
  const atEnd = scrollLeft >= scrollWidth - clientWidth - 1;
  return { page: atEnd ? count - 1 : Math.round(scrollLeft / step), count };
}

// initialPageCount: the page count before the strip is measured, when the caller already knows it.
// The dots are then there from the first paint, so nothing changes size after load.
export function usePagedStrip<T extends HTMLElement>(initialPageCount = 1) {
  const stripRef = useRef<T>(null);
  const [page, setPage] = useState(0);
  const [pageCount, setPageCount] = useState(initialPageCount);

  // the dots follow the strip: page on scroll, page count on resize
  useEffect(() => {
    const strip = stripRef.current;
    if (!strip) return;
    const update = () => {
      const pages = readPages(strip);
      setPage(pages.page);
      setPageCount(pages.count);
    };
    const observer = new ResizeObserver(update);
    observer.observe(strip);
    strip.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      strip.removeEventListener("scroll", update);
    };
  }, []);

  const goToPage = (target: number) => {
    const strip = stripRef.current;
    strip?.scrollTo({ left: target * pageStep(strip), behavior: "smooth" });
  };

  const scrollByPage = (direction: number) => {
    const strip = stripRef.current;
    strip?.scrollBy({ left: direction * pageStep(strip), behavior: "smooth" });
  };

  return { stripRef, page, pageCount, goToPage, scrollByPage };
}

/* one dot per page, the current page is the wide one; hidden when there is only one page */
export function PaginationDots({
  id,
  dotId,
  label,
  page,
  pageCount,
  onSelect,
  activeClassName = "bg-green-base",
  className,
}: {
  id: string;
  dotId: string;
  label: string; // read out with the page number, e.g. "Thumbnail page"
  page: number;
  pageCount: number;
  onSelect: (page: number) => void;
  activeClassName?: string; // colour of the current page's dot
  className?: string;
}) {
  if (pageCount < 2) return null;
  return (
    <div id={id} className={cn("flex justify-center gap-2", className)}>
      {Array.from({ length: pageCount }, (_, index) => (
        <button
          key={index}
          type="button"
          id={dotId}
          aria-label={`${label} ${index + 1}`}
          aria-current={index === page}
          onClick={() => onSelect(index)}
          className={cn(
            "h-2 rounded-full transition-all",
            index === page ? cn("w-6", activeClassName) : "w-2 bg-glass-gray-2 hover:bg-glass-gray-undertone",
          )}
        />
      ))}
    </div>
  );
}

export default function Carousel({
  id,
  label,
  children,
  className,
  dotsClassName,
}: {
  id: string;
  label: string; // read out with the page number, e.g. "My numbers page"
  children: ReactNode; // every child is one page
  className?: string;
  dotsClassName?: string; // spacing of the row with the dots and chevrons, which sits under the pages
}) {
  // every child is one page, so the page count is known on the server: the row with the dots is in the first paint
  const { stripRef, page, pageCount, goToPage, scrollByPage } = usePagedStrip<HTMLDivElement>(Children.count(children));
  // bare icons, no button look, same grey as the current page's dot. They sit beside the dots, so they
  // never cover a page's content; shown while the pointer is over the carousel (or on keyboard focus).
  // Without a page to go to the icon is hidden but keeps its place, so the dots do not move.
  const chevron = "text-glass-gray cursor-pointer opacity-0 group-hover/carousel:opacity-100 focus-visible:opacity-100 transition-opacity";
  return (
    <div id={id} className={cn("flex flex-col group/carousel", className)}>
      <div
        ref={stripRef}
        id="carousel-strip"
        className="flex gap-6 flex-1 min-h-0 overflow-x-auto snap-x snap-mandatory scrollbar-hidden" // gap: room between two pages while they slide
      >
        {Children.map(children, (child) => (
          <div id="carousel-page" className="w-full shrink-0 snap-start">
            {child}
          </div>
        ))}
      </div>
      {pageCount > 1 && (
        <div id="carousel-controls" className={cn("flex items-center justify-center gap-2", dotsClassName)}>
          <button type="button" id="carousel-previous-chevron" aria-label="Previous page" onClick={() => scrollByPage(-1)} className={cn(chevron, page === 0 && "invisible")}>
            <ChevronLeft className="size-3" />
          </button>
          <PaginationDots
            id="carousel-pagination"
            dotId="carousel-pagination-dot"
            label={label}
            page={page}
            pageCount={pageCount}
            onSelect={goToPage}
            activeClassName="bg-glass-gray"
          />
          <button type="button" id="carousel-next-chevron" aria-label="Next page" onClick={() => scrollByPage(1)} className={cn(chevron, page === pageCount - 1 && "invisible")}>
            <ChevronRight className="size-3" />
          </button>
        </div>
      )}
    </div>
  );
}
