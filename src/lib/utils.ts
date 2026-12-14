import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/* how many chips fit in two rows, leaving room for the "+N more" button when cut */
export function fitTwoRows(
  widths: number[],
  rowWidth: number,
  gap: number,
  moreWidth: number,
): number {
  let row = 0;
  let x = 0;
  for (let i = 0; i < widths.length; i++) {
    const width = widths[i];
    if (x > 0 && x + width > rowWidth) {
      row++;
      x = 0;
    }
    const isLast = i === widths.length - 1;
    if (
      row > 1 ||
      (row === 1 && !isLast && x + width + gap + moreWidth > rowWidth)
    )
      return i;
    x += width + gap;
  }
  return widths.length;
}
