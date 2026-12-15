import { cn } from "@heroui/react";
import Link from "next/link";
import { ComponentBaseProps } from "@/lib/types";

type StatTileProps = ComponentBaseProps & {
  id: string;
  value: number;
  label: string;
} & (
    | { href: string; onClick?: never; expanded?: never } // link: jumps to a section, like a document hyperlink
    | { href?: never; onClick: () => void; expanded?: boolean } // button: toggles something on the page
  );

/* number + label tile that grows on hover (portfolio stats, job page stats) */
export default function StatTile({
  id,
  value,
  label,
  href,
  onClick,
  expanded,
  className,
}: StatTileProps) {
  const classes = cn("base-tile", "portfolio-stat", className);
  const content = (
    <>
      <span id="stat-tile-value" className="portfolio-stat-value">
        {value}
      </span>
      <span id="stat-tile-label" className="portfolio-stat-label">
        {label}
      </span>
    </>
  );

  if (href)
    return (
      <Link id={id} href={href} className={classes}>
        {content}
      </Link>
    );
  return (
    <button
      id={id}
      type="button"
      aria-expanded={expanded}
      onClick={onClick}
      className={classes}
    >
      {content}
    </button>
  );
}
