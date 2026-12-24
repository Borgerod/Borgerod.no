import { ComponentBaseProps } from "@/lib/types";
import { cn } from "@heroui/react";
import hardSkills from "@data/skills.hard.json";
import softSkills from "@data/skills.soft.json";
import ListCard, { ListCardTab } from "./ListCard";

const SKILL_TABS: ListCardTab[] = [
  { id: "hard-skills", label: "Hard", items: hardSkills },
  {
    id: "soft-skills",
    label: "Soft",
    items: softSkills,
    className:
      "md:max-h-[calc(6*(--spacing(4)+(--spacing(2.25))))] sm:max-h-[calc(6*(--spacing(4)+(--spacing(2.25))))]",
  },
];

export default function SkillCard({
  className,
  children,
}: ComponentBaseProps & { children?: React.ReactNode }) {
  return (
    <ListCard
      id="skills"
      title="Skills"
      tabs={SKILL_TABS}
      headerClassName="sm:mb-auto"
      className={cn(
        // not a fan of static values but switching between hard and soft skills made both ListCards expand which was annoying to look at.
        "sm:h-76",
        "md:h-auto", // desktop: height comes from the grid (see sub-grid in page.tsx)
        className,
      )}
    >
      {children}
    </ListCard>
  );
}
