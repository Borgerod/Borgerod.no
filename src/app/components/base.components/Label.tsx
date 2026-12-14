import { cn } from "@heroui/react";
import { ReactNode } from "react";
import { ComponentBaseProps } from "@/lib/types";

type LabelProps = ComponentBaseProps & {
  id: string;
  as?: "h2" | "h3" | "span";
  children: ReactNode;
};

/* small mono uppercase label (section titles, list titles) */
export default function Label({
  id,
  as: Tag = "span",
  className,
  children,
}: LabelProps) {
  return (
    <Tag id={id} className={cn("base-label", className)}>
      {children}
    </Tag>
  );
}
