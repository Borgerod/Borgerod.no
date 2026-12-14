import { ComponentBaseProps, TagItem } from "@/lib/types";
import { cn } from "@heroui/react";
import { Card } from "@heroui/react";
import tools from "@data/tools.json";
import { Chip } from "@heroui/react";

export default function ToolCard({
  className,
  children,
}: ComponentBaseProps & { children?: React.ReactNode }) {
  return (
    <Card
      id="tools"
      className={cn(
        "bg-transparent",
        "shadow-none",
        "sm:glass",
        "sm:glass-white",
        "px-0",
        "sm:px-5",
        // top/bottom padding = card padding (from .card), so the title lines up with the expand button
        "sm:gap-1",
        className,
        "",
        "",
      )}
    >
      <Card.Header className="text-glass-black pb-2 sm:pb-0">
        <Card.Title className="text-start sm:text-center text-glass-black  text-[16px] font-normal">
          Tools
        </Card.Title>
      </Card.Header>
      <Card.Content className="p-0 overflow-x-hidden sm:mask-b-from-[calc(100%-(--spacing(6)))] sm:mask-t-from-[calc(100%-var(--fade-top))] sm:fade-top-on-scroll">
        <div className="flex pb-2 gap-1 flex-wrap h-full items-start content-start sm:after:w-full sm:after:h-5 md:max-h-[calc(5*(--spacing(3)+(--spacing(2.5))))]">
          {tools.map((tool: TagItem) => (
            <Chip
              size="sm"
              variant="soft"
              key={tool.id}
              id={tool.id}
              className={cn(
                "font-light",
                "px-2",
                "bg-glass-gray-light",
                "select-none",
                "",
              )}
            >
              <Chip.Label>{tool.name}</Chip.Label>
            </Chip>
          ))}
        </div>
      </Card.Content>
      {children}
    </Card>
  );
}
