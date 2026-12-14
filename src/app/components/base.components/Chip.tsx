import { cn } from "@heroui/react";
import { ReactNode } from "react";
import { ComponentBaseProps } from "@/lib/types";

const VARIANT_CLASS = {
  tag: "base-chip-tag", // mono chip (capabilities, tools, stat items)
  label: "base-chip-label", // tinted project label
} as const;

type ChipProps = ComponentBaseProps & {
  id: string;
  variant?: keyof typeof VARIANT_CLASS;
  small?: boolean; // tighter tag, used in the stat detail lists
  strong?: boolean; // dark label (who the project was made for)
  sub?: ReactNode; // muted text after the name, e.g. ×3
  children: ReactNode;
};

export default function Chip({
  id,
  variant = "tag",
  small = false,
  strong = false,
  sub,
  className,
  children,
}: ChipProps) {
  return (
    <span
      id={id}
      className={cn(
        "base-chip",
        VARIANT_CLASS[variant],
        small && "base-chip-small",
        strong && "base-chip-strong",
        className,
      )}
    >
      {children}
      {sub !== undefined && (
        <span id="chip-sub" className="base-chip-sub">
          {sub}
        </span>
      )}
    </span>
  );
}
