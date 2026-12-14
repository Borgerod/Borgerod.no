import { ComponentBaseProps, TagItem } from "@/lib/types";
import { cn } from "@heroui/react";
import { Card, Chip } from "@heroui/react";
import hardSkills from "@data/skills.hard.json";
import softSkills from "@data/skills.soft.json";
import { Tabs } from "@heroui/react";

export default function SkillCard({
  className,
  children,
}: ComponentBaseProps & { children?: React.ReactNode }) {
  return (
    <Card
      id="skills"
      className={cn(
        "bg-transparent",
        "shadow-none",
        "sm:glass",
        "sm:glass-white",
        "px-0",
        "sm:px-5",
        // top/bottom padding = card padding (from .card), so the title lines up with the expand button
        "sm:gap-1",
        // not a fan of static values but switching between hard and soft skills made both ListCards expand which was annoying to look at.
        "sm:h-76",
        "md:h-auto", // desktop: height comes from the grid (see sub-grid in page.tsx)
        className,
        "",
        "",
      )}
    >
      <Tabs className="contents">
        <Card.Header className="text-glass-black pb-2 sm:pb-0 sm:mb-auto">
          <Card.Title className="text-start sm:text-center text-glass-black  text-[16px] font-normal">
            Skills
          </Card.Title>
          <Tabs.ListContainer
            className={cn("flex", "gap-2", "h-fit", "bg-transparent", "", "")}
          >
            <Tabs.List
              aria-label="Options"
              className={cn(
                "h-fit",
                "bg-transparent",
                "bg-glass-white-muted",
                "mt-0.5",
                "text-sm",
                "",
              )}
            >
              <Tabs.Tab
                id="hard-skills"
                className={cn(
                  "h-fit",
                  "font-normal",
                  "focus:text-primary",
                  "text-secondary",
                  "",
                )}
              >
                Hard
                <Tabs.Indicator className="bg-glass-green-base" />
              </Tabs.Tab>
              <Tabs.Tab
                id="soft-skills"
                className={cn(
                  "h-fit",
                  "font-normal",
                  "focus:text-primary",
                  "text-secondary",
                  "",
                )}
              >
                Soft
                <Tabs.Indicator className="bg-glass-green-base" />
              </Tabs.Tab>
            </Tabs.List>
          </Tabs.ListContainer>
        </Card.Header>

        <Card.Content className="p-0 overflow-x-hidden sm:mask-b-from-[calc(100%-(--spacing(6)))] sm:mask-t-from-[calc(100%-var(--fade-top))] sm:fade-top-on-scroll">
          <Tabs.Panel
            id="hard-skills"
            className="px-0 gap-1 flex flex-wrap h-full items-start content-start sm:after:w-full sm:after:h-5"
          >
            {hardSkills.map((skill: TagItem) => (
              <Chip
                size="sm"
                variant="soft"
                key={skill.id}
                id={skill.id}
                className={cn(
                  "font-light",
                  "px-2",
                  "bg-glass-gray-light",
                  "select-none",
                  "",
                )}
              >
                <Chip.Label>{skill.name}</Chip.Label>
              </Chip>
            ))}
          </Tabs.Panel>

          <Tabs.Panel
            id="soft-skills"
            className="px-0 gap-1 flex flex-wrap h-full items-start content-start sm:after:w-full sm:after:h-5 md:max-h-[calc(6*(--spacing(4)+(--spacing(2.25))))] sm:max-h-[calc(6*(--spacing(4)+(--spacing(2.25))))]"
          >
            {softSkills.map((skill: TagItem) => (
              <Chip
                size="sm"
                variant="soft"
                key={skill.id}
                id={skill.id}
                className={cn(
                  "font-light",
                  "px-2",
                  "bg-glass-gray-light",
                  "select-none",
                  "",
                )}
              >
                <Chip.Label>{skill.name}</Chip.Label>
              </Chip>
            ))}
          </Tabs.Panel>
        </Card.Content>
      </Tabs>
      {children}
    </Card>
  );
}
