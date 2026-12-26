import { ComponentBaseProps, TagItem } from "@/lib/types";
import { Card, Chip, Tabs, cn } from "@heroui/react";

/*
  Shared card for a titled list of chips, split into tabs.
  Used by ToolCard (ListCard.tools.tsx) and SkillCard (ListCard.skills.tsx).
*/

export type ListCardTab = {
  id: string;
  label: string;
  items: TagItem[];
  className?: string; // extra classes for this tab's chip list
};

type ListCardProps = ComponentBaseProps & {
  id: string;
  title: string;
  tabs: ListCardTab[];
  headerClassName?: string;
  children?: React.ReactNode;
};

export default function ListCard({
  id,
  title,
  tabs,
  className,
  headerClassName,
  children,
}: ListCardProps) {
  return (
    <Card
      id={id}
      className={cn(
        "bg-transparent",
        "shadow-none",
        "rounded-none sm:rounded-5xl", // phone: no visible card, so round corners would only cut the title
        "sm:glass",
        "sm:glass-white",
        "px-0",
        "sm:px-5",
        // top/bottom padding = card padding (from .card), so the title lines up with the expand button
        "sm:gap-1",
        "short:py-3", // more height for the list
        className,
      )}
    >
      <Tabs className="contents">
        <Card.Header
          id="list-card-header"
          className={cn("text-glass-black", headerClassName)}
        >
          <Card.Title
            id="list-card-title"
            className="text-start sm:text-center text-glass-black  text-[16px] font-normal"
          >
            {title}
          </Card.Title>
          <Tabs.ListContainer
            id="list-card-tab-switch"
            className={cn("flex", "gap-2", "h-fit", "bg-transparent")}
          >
            <Tabs.List
              aria-label={`${title} options`}
              className={cn(
                "h-fit",
                "bg-transparent",
                "bg-glass-white-muted",
                "mt-0.5",
                "text-sm",
              )}
            >
              {tabs.map((tab) => (
                <Tabs.Tab
                  key={tab.id}
                  id={tab.id}
                  className={cn(
                    "sm:h-fit", // phone: HeroUI default tab height, easier to tap
                    "px-2", // room for the label in narrow cards
                    "font-normal",
                    "focus:text-primary",
                    "text-secondary",
                  )}
                >
                  {tab.label}
                  <Tabs.Indicator className="bg-glass-green-base" />
                </Tabs.Tab>
              ))}
            </Tabs.List>
          </Tabs.ListContainer>
        </Card.Header>

        <Card.Content
          id="list-card-content"
          className="p-0 overflow-x-hidden sm:mask-b-from-[calc(100%-(--spacing(6)))] sm:mask-t-from-[calc(100%-var(--fade-top))] sm:fade-top-on-scroll"
        >
          {tabs.map((tab) => (
            <Tabs.Panel
              key={tab.id}
              id={tab.id}
              className={cn(
                "px-0 gap-1 flex flex-wrap h-full items-start content-start sm:after:w-full sm:after:h-5",
                // phone: no room of its own.
                // above the chips: only the card gap, same as the other cards (title -> content).
                // under the chips: the gap under the card equals the other section gaps.
                "max-sm:py-0",
                "max-sm:gap-1.5", // phone: bigger text needs a bit more air between the chips
                tab.className,
              )}
            >
              {tab.items.map((item) => (
                <Chip
                  size="sm"
                  variant="soft"
                  key={item.id}
                  id={item.id}
                  className={cn(
                    "font-light",
                    "px-2",
                    "max-sm:px-3 max-sm:py-0.5", // phone: room around the bigger text
                    "bg-glass-gray-light",
                    "select-none",
                  )}
                >
                  <Chip.Label>{item.name}</Chip.Label>
                </Chip>
              ))}
            </Tabs.Panel>
          ))}
        </Card.Content>
      </Tabs>
      {children}
    </Card>
  );
}
