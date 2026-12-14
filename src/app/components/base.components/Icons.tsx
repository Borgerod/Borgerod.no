import { ComponentBaseProps } from "@/lib/types";

type IconProps = ComponentBaseProps & { size: number };

/* stroke icons share these svg attributes */
const strokeProps = (size: number, strokeWidth: number) => ({
  "aria-hidden": true,
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth,
  strokeLinecap: "round" as const,
});

export function ArrowUpRightIcon({ size, className }: IconProps) {
  return (
    <svg
      id="arrow-up-right-icon"
      {...strokeProps(size, 2)}
      strokeLinejoin="round"
      className={className}
    >
      <path d="M7 17L17 7" />
      <path d="M8 7h9v9" />
    </svg>
  );
}

export function InfoIcon({ size, className }: IconProps) {
  return (
    <svg id="info-icon" {...strokeProps(size, 2.4)} className={className}>
      <path d="M12 11v6" />
      <path d="M12 7h.01" />
    </svg>
  );
}

export function SearchIcon({ size, className }: IconProps) {
  return (
    <svg id="search-icon" {...strokeProps(size, 2.4)} className={className}>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" />
    </svg>
  );
}

export function GithubIcon({ size, className }: IconProps) {
  return (
    <svg
      id="github-icon"
      aria-hidden
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
    >
      <path d="M12 2C6.48 2 2 6.58 2 12.25c0 4.530 2.87 8.37 6.84 9.73.5.09.68-.22.68-.49v-1.7c-2.78.62-3.37-1.38-3.37-1.38-.46-1.18-1.110-1.5-1.11-1.5-.91-.64.07-.62.07-.62 1 .07 1.53 1.06 1.53 1.06.89 1.57 2.34 1.12 2.91.85.09-.66.35-1.12.63-1.37-2.22-.26-4.56-1.14-4.56-5.07 0-1.12.39-2.04 1.03-2.76-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05a9.4 9.4 0 0 1 5 0c1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.640 1.03 2.76 0 3.94-2.34 4.81-4.57 5.06.36.32.68.94.68 1.9v2.81c0 .27.18.59.69.49A10.1 10.1 0 0 0 22 12.25C22 6.58 17.52 2 12 2z" />
    </svg>
  );
}
