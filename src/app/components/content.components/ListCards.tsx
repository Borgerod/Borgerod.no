"use client";
import { useState } from "react";
import { Button, cn, Separator } from "@heroui/react";
import {
  ChevronsCollapseUpRight,
  ChevronsExpandUpRight,
} from "@gravity-ui/icons";
import { ComponentBaseProps } from "@/lib/types";
import ToolCard from "./ListCard.tools";
import SkillCard from "./ListCard.skills";

/*
  Holds ToolCard and SkillCard in a 5-row grid.
  Desktop (md and up) only: each card has an expand button. Expanding one card
  gives it 4 rows and collapses the other to 1 row (title only).
  Pressing the button on the expanded card restores the default 2 / 3 split.
*/

type CardId = "tools" | "skills";

// collapsed card: hide the list (and the Skills tab switch) so only the title is left
const COLLAPSED = cn(
  "md:**:data-[slot=card-content]:hidden",
  "md:**:data-[slot=tabs-list-container]:hidden",
);

// expanded card: restart the list's top fade (fade-top-restart in globals.css),
// else a list that no longer scrolls keeps the fade it had when scrolled down
const EXPANDED = "md:**:data-[slot=card-content]:[animation-name:fade-top-restart]";

function ExpandButton({
  label,
  isExpanded,
  onPress,
}: {
  label: string;
  isExpanded: boolean;
  onPress: () => void;
}) {
  const Icon = isExpanded ? ChevronsCollapseUpRight : ChevronsExpandUpRight;
  return (
    <Button
      aria-label={`${isExpanded ? "Collapse" : "Expand"} ${label}`}
      aria-expanded={isExpanded}
      onPress={onPress}
      isIconOnly
      size="sm"
      variant="tertiary"
      className={cn(
        "hidden md:flex",
        // size-6 = title line height (leading-6)
        // top/right = card padding, same as the card title and #word-history toggle
        "absolute top-card right-card",
        "short:top-3", // follows the smaller padding of ListCard
        // "!" is needed: the Button's own size and colour rules win over plain classes
        "size-6! min-w-0 p-0",
        // icon only: no background in any state
        "bg-transparent! text-glass-black! hover:text-foreground!",
        // hidden until the card is hovered; always visible for keyboard focus and touch screens
        "opacity-0 transition", // transition: opacity + hover scale
        "hover:scale-105", // grow whole button on hover
        "group-hover/list:opacity-100",
        "focus-visible:opacity-100",
        "pointer-coarse:opacity-100",
      )}
    >
      <Icon className="size-4" />
    </Button>
  );
}

export default function ListCards({ className }: ComponentBaseProps) {
  const [expanded, setExpanded] = useState<CardId | null>(null);
  const toggle = (id: CardId) =>
    setExpanded((current) => (current === id ? null : id));

  return (
    <div
      id="sub-grid"
      className={cn(
        "grid",
        "grid-cols-1",
        "grid-rows-[auto_auto_auto_auto_auto]",
        // desktop: the leftover height goes to the cards, so they always fill the grid.
        // default: shared by row 2 (inside ToolCard) and the last row (inside SkillCard). expanded: row 2 (inside the expanded card).
        expanded
          ? "md:grid-rows-[auto_minmax(0,1fr)_auto_auto_auto]"
          : "md:grid-rows-[auto_minmax(0,1fr)_auto_auto_minmax(0,1fr)]",
        "gap-5",
        className,
      )}
    >
      <ToolCard
        className={cn(
          "group/list",
          "col-span-full",
          "row-start-1",
          "row-span-2",
          expanded === "tools" && cn("md:row-span-4", EXPANDED),
          expanded === "skills" && cn("md:row-span-1", COLLAPSED),
        )}
      >
        <ExpandButton
          label="Tools"
          isExpanded={expanded === "tools"}
          onPress={() => toggle("tools")}
        />
      </ToolCard>
      <Separator
        variant="secondary"
        className=" col-span-full row-start-3 w-full bg-glass-gray-dark flex sm:hidden"
      />
      <SkillCard
        className={cn(
          "group/list",
          "col-span-full",
          "row-start-4",
          "sm:row-start-3",
          "row-span-3",
          expanded === "skills" && cn("md:row-start-2 md:row-span-4", EXPANDED),
          expanded === "tools" && cn("md:row-start-5 md:row-span-1", COLLAPSED),
        )}
      >
        <ExpandButton
          label="Skills"
          isExpanded={expanded === "skills"}
          onPress={() => toggle("skills")}
        />
      </SkillCard>
    </div>
  );
}
