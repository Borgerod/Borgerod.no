"use client";
import { useLayoutEffect, useRef, useState } from "react";
import Chip from "@/app/components/base.components/Chip";
import ChipButton from "@/app/components/base.components/ChipButton";
import Label from "@/app/components/base.components/Label";
import { fitTwoRows } from "@/lib/utils";

type ProjectChipListProps = {
  id: string;
  title: string;
  items: string[];
};

/* chip list capped at two rows; "+N more" opens the rest */
export default function ProjectChipList({
  id,
  title,
  items,
}: ProjectChipListProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState(items.length);
  const [open, setOpen] = useState(false);

  useLayoutEffect(() => {
    const list = listRef.current;
    const measure = measureRef.current;
    if (!list || !measure) return;
    /* real rendered widths: every chip, then the "+N more" button */
    const compute = () => {
      const widths = [...measure.children].map(
        (el) => (el as HTMLElement).offsetWidth,
      );
      const moreWidth = widths.pop() ?? 0;
      const gap = parseFloat(getComputedStyle(list).columnGap) || 0;
      setFit(fitTwoRows(widths, list.clientWidth, gap, moreWidth));
    };
    compute();
    const observer = new ResizeObserver(compute);
    observer.observe(list);
    observer.observe(measure);
    document.fonts.ready.then(compute);
    return () => observer.disconnect();
  }, [items]);

  const hasMore = fit < items.length;
  const cut = hasMore && !open;
  const shown = cut ? items.slice(0, fit) : items;

  return (
    <div id={id} className="portfolio-chip-block">
      <Label id="project-chip-list-title" as="h3">
        {title}
      </Label>
      <div
        id="project-chip-list-items"
        ref={listRef}
        className="portfolio-chip-list"
      >
        {shown.map((item) => (
          <Chip key={item} id="project-chip-list-chip">
            {item}
          </Chip>
        ))}
        {hasMore && (
          <ChipButton
            id="project-chip-list-more"
            expanded={open}
            onClick={() => setOpen(!open)}
          >
            {cut ? `+${items.length - fit} more` : "Show less"}
          </ChipButton>
        )}
        <div
          id="project-chip-list-measure"
          className="portfolio-chip-measure"
          aria-hidden
        >
          <div
            id="project-chip-list-measure-row"
            ref={measureRef}
            className="portfolio-chip-measure-row"
          >
            {items.map((item) => (
              <Chip key={item} id="project-chip-list-measure-chip">
                {item}
              </Chip>
            ))}
            <ChipButton id="project-chip-list-measure-more" expanded={false}>
              {`+${items.length} more`}
            </ChipButton>
          </div>
        </div>
      </div>
    </div>
  );
}
