import { cn } from "@heroui/react";
import { ReactNode } from "react";
import { ComponentBaseProps } from "@/lib/types";

type IconButtonProps = ComponentBaseProps & {
  id: string;
  label: string; // aria-label
  onClick: () => void;
  accent?: boolean; // green icon
  expanded?: boolean; // toggle buttons: sets aria-expanded
  children: ReactNode;
};

/* small ghost button holding an icon or a glyph like × */
export default function IconButton({
  id,
  label,
  onClick,
  accent = false,
  expanded,
  className,
  children,
}: IconButtonProps) {
  return (
    <button
      id={id}
      type="button"
      aria-label={label}
      aria-expanded={expanded}
      onClick={onClick}
      className={cn(
        "base-chip",
        "base-icon-button",
        accent && "base-icon-button-accent",
        className,
      )}
    >
      {children}
    </button>
  );
}
