"use client";
import { ComponentBaseProps, ProjectItem } from "@/lib/types";
import { cn } from "@heroui/react";
import { Card } from "@heroui/react";
import projects from "@data/projects.json";
import Image from "next/image";
import Link from "next/link";
import { IoIosMore } from "react-icons/io";
import { useEffect, useState } from "react";

// one look for every portfolio tile (projects and "See all"): the link grows, the tile inside it has the look
const TILE_LINK = cn(
  "group",
  "h-full",
  "w-full",
  // grows a little on hover (same as the job page project buttons)
  "transition",
  "hover:scale-105",
  "hover:z-10", // grown tile sits above its neighbours
  // the button's drop shadow sits here, not on the tile: SquirclePolyfill clips the tile, which cuts its shadow off
  "shadow-glass",
  "hover:shadow-glass-hover",
);
const TILE = cn(
  "h-full",
  "w-full",
  "font-light",
  "rounded-none", // only the block's 4 outer corners are round (cornerOf)
  "px-1 py-2", // narrow sides: long names must fit on one line
  "gap-0",
  "grid",
  "grid-rows-2",
  "bg-glass-gray-light-2",
  "group-hover:bg-glass-gray-light-2-hover",
  "transition", // tint fades along with the growth
  "shadow-none!", // the link around it casts the shadow (TILE_LINK)
  // lit top-left edge + soft sheen from the top, like the glass cards (light from top-left, shadow bottom-right).
  // strengths (8% / 6% white) tuned by eye against the dark card.
  "inset-shadow-[1px_1px_0_0_rgb(255_255_255/0.08)]",
  "bg-linear-to-b from-white/6 to-transparent to-50%",
);

export default function COMPONENTNAME({ className }: ComponentBaseProps) {
  const [maxProjects, setMaxProjects] = useState<number>(7);

  useEffect(() => {
    /*limits the grid items based on screen size*/
    const update = () => {
      const w = window.innerWidth;
      if (w >= 1024) setMaxProjects(7);
      else if (w >= 768) setMaxProjects(5);
      else if (w >= 640) setMaxProjects(7);
      else setMaxProjects(5);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  /* The grid is always 2 full rows (projects + "See all"), so it has (maxProjects + 1) / 2 columns.
     The 4 corner tiles get the inner corner (card corner - card padding), so a tile that
     grows on hover keeps its corner and is not cut off by the grid. */
  const columns = (maxProjects + 1) / 2;
  const cornerOf = (index: number) =>
    cn(
      index === 0 && "rounded-tl-card-inset",
      index === columns - 1 && "rounded-tr-card-inset",
      index === columns && "rounded-bl-card-inset",
      index === maxProjects && "rounded-br-card-inset",
    );

  return (
    <Card
      id="project-display"
      className={cn(
        "glass",
        "glass-gray",
        "gap-1",
        className,
        "h-fit",
      )}
    >
      <Card.Header>
        <Card.Title className="text-accent-foreground-muted text-[16px] font-normal">
          Portfolio
        </Card.Title>
      </Card.Header>

      <Card.Content
        id="project container grid"
        className={cn(
          "bg-transparent",
          "p-0",
          "gap-1",
          ////* grid
          "grid",
          "grid-cols-3",
          "sm:grid-cols-4",
          "md:grid-cols-3",
          "lg:grid-cols-4",
          "auto-rows-fr", // every row the same height, whether names take one line or two
          // no tint or shadow here: it would show in the gaps between the tiles. Every tile casts its own (TILE_LINK)
        )}
      >
        {projects.slice(0, maxProjects).map((project: ProjectItem, index) => (
          <Link
            id={`${project.id} portfolio-grid-button url-redirect portfolio-page-route`}
            href={project.url}
            key={project.id}
            className={cn(TILE_LINK, cornerOf(index), "aspect-square", "md:aspect-auto")}
            data-squircle-shadow
            target="_blank"
            rel="noopener noreferrer"
          >
            <Card id="portfolio-tile" className={cn(TILE, cornerOf(index))}>
              <Card.Header
                className={cn(
                  "max-w-10 md:max-w-7",
                  "min-w-8 md:min-w-5",
                  "relative",
                  "h-8 md:h-5",
                  "w-full",
                  "place-self-center",
                  "",
                  "",
                )}
              >
                <Image
                  src={project.icon}
                  alt={project.alt}
                  sizes="64px"
                  fill
                  className={cn(
                    "object-contain",
                    "opacity-60",
                    "group-hover:opacity-100",
                    "group-hover:text-accent-foreground",
                    "",
                    "",
                  )}
                />
              </Card.Header>
              <Card.Content
                className={cn(
                  "text-xs",
                  "w-min max-w-full justify-self-center", // one word per line: every two-word name wraps the same way
                  "wrap-break-word",
                  "break-normal",
                  "text-center",
                  "text-accent-foreground-muted",
                  "group-hover:text-accent-foreground",
                  "group-hover:opacity-110",
                  "",
                  "",
                )}
              >
                {project.name}
              </Card.Content>
            </Card>
          </Link>
        ))}
        <Link
          id="see-all-button portfolio-grid-button url-route portfolio-page-route"
          href="./portfolio"
          className={cn(TILE_LINK, cornerOf(maxProjects))}
          data-squircle-shadow
          target="_blank"
          rel="noopener noreferrer"
        >
          <Card id="portfolio-tile" className={cn(TILE, cornerOf(maxProjects))}>
            <Card.Header
              className={cn(
                "h-8 md:h-5",
                "max-w-10 md:max-w-7",
                "min-w-8 md:min-w-5",
                "aspect-auto",
                "place-self-center",
                // deviates from sibling:
                "self-end",
                "text-3xl md:text-xl",
                "font-semibold",
                "text-accent-foreground-muted",
                "group-hover:text-accent-foreground",
                "opacity-60",
                "group-hover:opacity-100",
                "group-hover:text-accent-foreground",
              )}
            >
              <IoIosMore />
            </Card.Header>
            <Card.Content
              className={cn(
                "text-xs",
                "wrap-anywhere",
                "break-normal",
                "text-center",
                "text-accent-foreground-muted",
                "group-hover:text-accent-foreground",
                "group-hover:opacity-110",
                "",
                "",
              )}
            >
              See all
            </Card.Content>
          </Card>
        </Link>
      </Card.Content>
    </Card>
  );
}
