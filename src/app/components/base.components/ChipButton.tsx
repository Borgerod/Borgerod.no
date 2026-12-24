import { cn } from "@heroui/react";
import { ReactNode } from "react";
import { ComponentBaseProps } from "@/lib/types";

type ChipButtonProps = ComponentBaseProps & {
  id: string;
  expanded?: boolean; // toggle buttons: sets aria-expanded
  onClick?: () => void; // left out on hidden copies used for measuring
  children: ReactNode;
};

/* dashed chip button ("+N more" / "Show less" / dev mode switch) */
export default function ChipButton({
  id,
  expanded,
  onClick,
  className,
  children,
}: ChipButtonProps) {
  return (
    <button
      id={id}
      type="button"
      aria-expanded={expanded}
      onClick={onClick}
      className={cn("base-chip", "base-chip-more", className)}
    >
      {children}
    </button>
  );
}
