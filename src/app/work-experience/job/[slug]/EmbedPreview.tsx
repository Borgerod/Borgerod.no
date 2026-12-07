"use client";

import { useEffect, useRef, useState } from "react";
import { Button, Card, cn } from "@heroui/react";
import {
  ArrowUpRightFromSquare,
  ChevronDown,
  ChevronUp,
} from "@gravity-ui/icons";
import type { EmbedItem } from "@/lib/types";

/* Shows each embed (a standalone HTML page in /public) inside the job/project page.
   Collapsed: only the top of the page shows, faded at the bottom.
   The pull-tab under the frame expands it to the page's full height. */

const COLLAPSED_HEIGHT = 448; // px, about one screen of the embedded page

function Embed({ embed }: { embed: EmbedItem }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [fullHeight, setFullHeight] = useState(COLLAPSED_HEIGHT);

  const frameRef = useRef<HTMLIFrameElement>(null);

  // same-origin file, so its real height can be read. The frame may finish loading
  // before React hydrates (onLoad missed), so also measure on mount and keep it in
  // sync when the embedded page reflows (window resize changes its width).
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    let observer: ResizeObserver | undefined;
    const measure = () => {
      const body = frame.contentDocument?.body;
      if (!body) return;
      setFullHeight(body.scrollHeight);
      observer?.disconnect();
      observer = new ResizeObserver(() => setFullHeight(body.scrollHeight));
      observer.observe(body);
    };
    if (frame.contentDocument?.readyState === "complete") measure();
    frame.addEventListener("load", measure);
    return () => {
      frame.removeEventListener("load", measure);
      observer?.disconnect();
    };
  }, []);

  return (
    <div id="embed-preview-item" className="flex flex-col">
      <div
        id="embed-preview-header"
        className="flex items-center justify-between gap-2 mb-3"
      >
        <h3 className="text-lg font-semibold">{embed.title}</h3>
        <a
          id="embed-preview-open-link"
          href={embed.src}
          target="_blank"
          rel="noopener"
          aria-label={`Open ${embed.title} in a new tab`}
          className="text-glass-black hover:text-foreground transition-colors"
        >
          <ArrowUpRightFromSquare className="size-4" />
        </a>
      </div>
      <div
        id="embed-preview-frame"
        className={cn(
          "relative overflow-hidden rounded-t-lg border border-b-0",
          "transition-[height] duration-500 ease-in-out",
        )}
        style={{ height: isExpanded ? fullHeight : COLLAPSED_HEIGHT }}
      >
        <iframe
          src={embed.src}
          title={embed.title}
          loading="lazy"
          scrolling="no" // frame is sized to the full page; the tab reveals the rest
          ref={frameRef}
          className="w-full block"
          style={{ height: fullHeight }}
        />
        {/* fade hints that there is more below */}
        <div
          className={cn(
            "pointer-events-none absolute inset-x-0 bottom-0 h-24",
            "bg-linear-to-t from-black/60 to-transparent",
            "transition-opacity duration-300",
            isExpanded && "opacity-0",
          )}
        />
      </div>
      {/* pull-tab: full-width bar joined to the frame's bottom edge */}
      <Button
        id="embed-preview-expand-tab"
        aria-expanded={isExpanded}
        onPress={() => setIsExpanded((v) => !v)}
        variant="tertiary"
        size="sm"
        className={cn(
          "w-full h-8 rounded-t-none rounded-b-lg border border-t-0",
          "text-xs font-medium gap-1",
          "text-glass-black! hover:text-foreground!",
        )}
      >
        {isExpanded ? "Show less" : "Show full report"}
        {isExpanded ? (
          <ChevronUp className="size-3.5" />
        ) : (
          <ChevronDown className="size-3.5" />
        )}
      </Button>
    </div>
  );
}

export default function EmbedPreview({ embeds }: { embeds: EmbedItem[] }) {
  if (!embeds.length) return null; // job/project without embeds

  return (
    <Card
      id="embed-preview-card"
      className={cn(
        "space-y-6",
        "col-span-full",
        "h-fit",
        "w-full",
        "md:glass",
        "md:glass-white",
        "m-0",
        "unset-glass",
      )}
    >
      {embeds.map((embed) => (
        <Embed key={embed.src} embed={embed} />
      ))}
    </Card>
  );
}
