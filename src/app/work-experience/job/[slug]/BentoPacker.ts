/*
Description:
  Packs texts into one bento grid with no holes, where every box is sized after its own text.
  Boxes can span any number of columns and rows.

How it works:
  1. Measure: for every text and every box size, check how well the text fills the box.
     The text size is always the same; only the boxes change.
  2. Pack: always fill the highest free spot, furthest to the left, and keep only the best
     attempts for each step. A box costs more when it has empty space, wraps its text,
     or touches a box of similar shape.

  Boxes come out in reading order: the first is top left, the last is bottom right.
  Runs on the server, so the browser gets a finished CSS grid.
*/

export type BentoTile = {
  index: number; // position of the text in the input
  column: number; // 0-based
  row: number; // 0-based
  colSpan: number;
  rowSpan: number;
};

type State = {
  skyline: number[]; // bottom edge of the boxes so far, per column
  used: number; // bitmask of the texts already placed
  cost: number; // cost of the boxes so far
  expected: number; // cost + a guess for the boxes still to come
  tile?: BentoTile; // the box placed last
  previous?: State; // the state before that box
};

// Grid and card sizes in px. They must match the classes in AchievementsCard.tsx.
const COLUMNS = 24;
const GAP = 14; // gap-3.5
const ROW_HEIGHT = 11; // auto-rows
const CARD_PADDING = 50; // p-6 + border, both sides
const CARD_LABEL = 28; // number label + gap-3
const LINE_HEIGHT = 1.375; // leading-snug
const FONT_SIZE = 18; // text-lg

const MIN_COL_SPAN = 5; // room for the number label
const MIN_ROW_SPAN = 5; // one line of text
const MAX_ROW_SPAN = 24;
const MAX_LINES = 6; // browsers stop balancing longer texts, which can leave orphans
const MIN_FILL = 0.5; // share of the box width the text must cover
const MAX_EMPTY_LINES = 2;
const KEPT_ATTEMPTS = [300, 1200]; // more = slower, but better layouts; the next one runs only if no layout was found
const KEPT_PER_SET = 0.2; // at most this share may use the same set of texts, to keep a mix

const COST = {
  emptyWidth: 20,
  emptyLines: 2.5, // per line of text that would still fit
  extraLines: 0.4, // per time the text is wrapped to double its fewest possible lines
  similarNeighbour: 1.5, // same width and height
  alignedNeighbour: 0.4, // both edges line up, which reads as a plain row or column
  straightCut: 1.5, // a gap running across the whole grid
  unevenBottom: 1, // the boxes left are too small to level out the bottom edge
  step: 0.4, // per step in the bottom edge, since a flat edge is easier to finish
};

// Letter widths relative to the font size (system-ui), with a little to spare for other fonts
const LETTER_WIDTHS = new Map(
  (
    [
      [0.2, ",.:;"],
      [0.25, " 'I`ijl|’"],
      [0.3, "!()[]f{}"],
      [0.35, "Jrt"],
      [0.4, '"*-/\\_s'],
      [0.45, "?Lcxz"],
      [0.5, "EFTaekvyå–"],
      [0.55, "$0123456789BPSYZhnu"],
      [0.6, "#CKRVXbdgopqø"],
      [0.65, "AÅ"],
      [0.7, "+<=>DGHU^w~"],
      [0.75, "NOQØ"],
      [0.8, "%&"],
      [0.85, "mæÆ"],
      [0.9, "M"],
      [0.95, "@W"],
    ] as [number, string][]
  ).flatMap(([width, letters]) => [...letters].map((letter) => [letter, width] as const)),
);
const DEFAULT_LETTER_WIDTH = 0.6;
const SPARE_WIDTH = 1.02;

function textWidth(text: string): number {
  return (
    [...text].reduce((sum, c) => sum + (LETTER_WIDTHS.get(c) ?? DEFAULT_LETTER_WIDTH), 0) *
    SPARE_WIDTH
  );
}

function countLines(words: number[], space: number, width: number): number {
  let lines = 1;
  let x = 0;
  for (const word of words) {
    if (word > width) return Infinity;
    if (x > 0 && x + space + word > width) {
      lines++;
      x = word;
    } else {
      x += x > 0 ? space + word : word;
    }
  }
  return lines;
}

// the width the text really uses once text-balance has evened out its lines
function balancedWidth(words: number[], space: number, width: number, lines: number): number {
  let low = 0;
  let high = width;
  while (high - low > 2) {
    const middle = (low + high) / 2;
    if (countLines(words, space, middle) <= lines) high = middle;
    else low = middle;
  }
  return high;
}

// costs[colSpan][rowSpan] = how badly the text fits that box, or undefined if it does not suit
function measure(text: string, gridWidth: number): (number | undefined)[][] {
  const words = text.split(/\s+/).filter(Boolean).map(textWidth);
  const space = textWidth(" ");
  const columnWidth = (gridWidth - GAP * (COLUMNS - 1)) / COLUMNS;
  const costs: (number | undefined)[][] = Array.from({ length: COLUMNS + 1 }, () => []);

  const fewestLines = countLines(words, space, (gridWidth - CARD_PADDING) / FONT_SIZE);

  for (let colSpan = MIN_COL_SPAN; colSpan <= COLUMNS; colSpan++) {
    const width = colSpan * (columnWidth + GAP) - GAP - CARD_PADDING;
    const lines = countLines(words, space, width / FONT_SIZE);
    if (lines > MAX_LINES) continue;
    const usedWidth = balancedWidth(words, space, width / FONT_SIZE, lines) * FONT_SIZE;
    if (usedWidth / width < MIN_FILL) continue;
    const usedHeight = lines * FONT_SIZE * LINE_HEIGHT;

    for (let rowSpan = MIN_ROW_SPAN; rowSpan <= MAX_ROW_SPAN; rowSpan++) {
      const height = rowSpan * (ROW_HEIGHT + GAP) - GAP - CARD_PADDING - CARD_LABEL;
      if (height < usedHeight) continue;
      const emptyLines = Math.floor((height - usedHeight) / (FONT_SIZE * LINE_HEIGHT));
      if (emptyLines > MAX_EMPTY_LINES) break;
      costs[colSpan][rowSpan] =
        COST.emptyWidth * (1 - usedWidth / width) ** 2 +
        COST.emptyLines * emptyLines +
        COST.extraLines * (lines / fewestLines - 1);
    }
  }
  return costs;
}

// the cheapest box for a text, used to guess what the texts not placed yet will need
function bestFit(costs: (number | undefined)[][]) {
  let best = { cost: Infinity, area: 0 };
  costs.forEach((rows, w) =>
    rows.forEach((cost, h) => {
      if (cost !== undefined && cost < best.cost) best = { cost, area: w * h };
    }),
  );
  return best;
}

// highest free spot, furthest to the left
function findSpot(skyline: number[]) {
  const y = Math.min(...skyline);
  const x = skyline.indexOf(y);
  let end = x;
  while (end < COLUMNS && skyline[end] === y) end++;
  return { x, y, width: end - x };
}

function similarityCost(state: State, x: number, y: number, w: number, h: number): number {
  let cost = 0;
  for (let s: State | undefined = state; s?.tile; s = s.previous) {
    const { column, row, colSpan, rowSpan } = s.tile;
    const besideIt = (column + colSpan === x || column === x + w) && row < y + h && row + rowSpan > y;
    const belowIt = row + rowSpan === y && column < x + w && column + colSpan > x;
    if (!besideIt && !belowIt) continue;
    if (Math.abs(colSpan - w) <= 1 && Math.abs(rowSpan - h) <= 1) cost += COST.similarNeighbour;
    const aligned = belowIt ? column === x && colSpan === w : row === y && rowSpan === h;
    if (aligned) cost += COST.alignedNeighbour;
  }
  return cost;
}

// each layout is worked out once, then reused for every visitor
const layouts = new Map<string, BentoTile[]>();

/* order: keep the texts in this order (used by smaller screens, so the numbers match).
   Without it the packer is free to pick the order that fits best. */
export function packBento(texts: string[], gridWidth: number, order?: number[]): BentoTile[] {
  const key = JSON.stringify([texts, gridWidth, order]);
  const layout = layouts.get(key) ?? findLayout(texts, gridWidth, order);
  layouts.set(key, layout);
  return layout;
}

function findLayout(texts: string[], gridWidth: number, order?: number[]): BentoTile[] {
  const fitCosts = texts.map((text) => measure(text, gridWidth));
  const bestFits = fitCosts.map(bestFit);

  // what the texts not placed yet will cost at least, and the room they need
  function estimateRest(used: number) {
    const rest = bestFits.filter((_, index) => !(used & (1 << index)));
    return {
      cost: rest.reduce((sum, fit) => sum + fit.cost, 0),
      area: rest.reduce((sum, fit) => sum + fit.area, 0),
    };
  }

  // every way to put one more box in the next free spot
  function placeNext(state: State, step: number): State[] {
    const left = texts.length - step - 1;
    const { x, y, width } = findSpot(state.skyline);
    const cut = step > 0 && width === COLUMNS ? COST.straightCut : 0;
    const next: State[] = [];

    for (const index of order ? [order[step]] : texts.keys()) {
      if (state.used & (1 << index)) continue;
      const used = state.used | (1 << index);
      const rest = estimateRest(used);

      // the last box has to fill the whole spot, and end in the bottom right corner
      if (left === 0 && x + width !== COLUMNS) continue;
      for (let w = left === 0 ? width : MIN_COL_SPAN; w <= width; w++) {
        if (w < width && width - w < MIN_COL_SPAN) continue;
        for (let h = MIN_ROW_SPAN; h <= MAX_ROW_SPAN; h++) {
          const fitCost = fitCosts[index][w][h];
          if (fitCost === undefined) continue;

          const skyline = state.skyline.slice().fill(y + h, x, x + w);
          const bottom = Math.max(...skyline);
          let steps = 0;
          let hole = 0;
          for (let i = 0; i < COLUMNS; i++) {
            if (i > 0 && skyline[i] !== skyline[i - 1]) steps++;
            hole += bottom - skyline[i];
          }
          // each box left can level out one step at most
          if (steps > (left === 0 ? 0 : left + 1)) continue;

          const cost = state.cost + fitCost + cut + similarityCost(state, x, y, w, h);
          const uneven = left > 0 ? Math.max(0, hole / rest.area - 1) : 0;
          next.push({
            skyline,
            used,
            cost,
            expected: cost + rest.cost + COST.unevenBottom * uneven + COST.step * steps,
            tile: { index, column: x, row: y, colSpan: w, rowSpan: h },
            previous: state,
          });
        }
      }
    }
    return next;
  }

  // the best attempts, without copies of the same outline and with a mix of texts
  function pickBest(states: State[], keptAttempts: number): State[] {
    const perSet = order ? keptAttempts : keptAttempts * KEPT_PER_SET;
    const keptPerSet = new Map<number, number>();
    const seen = new Set<string>();
    const kept: State[] = [];
    states.sort((a, b) => a.expected - b.expected);
    for (const state of states) {
      if (kept.length >= keptAttempts) break;
      const count = keptPerSet.get(state.used) ?? 0;
      if (count >= perSet) continue;
      const key = `${state.used}:${state.skyline}`;
      if (seen.has(key)) continue;
      seen.add(key);
      keptPerSet.set(state.used, count + 1);
      kept.push(state);
    }
    return kept;
  }

  function search(keptAttempts: number): State | undefined {
    let states: State[] = [{ skyline: Array(COLUMNS).fill(0), used: 0, cost: 0, expected: 0 }];
    for (let step = 0; step < texts.length; step++) {
      let next = states.flatMap((state) => placeNext(state, step));
      // the last two boxes are placed together, so no good ending is thrown away too early
      if (step === texts.length - 2) {
        step++;
        next = next.flatMap((state) => placeNext(state, step));
      }
      states = pickBest(next, keptAttempts);
    }
    return states[0];
  }

  for (const keptAttempts of KEPT_ATTEMPTS) {
    const tiles: BentoTile[] = [];
    for (let s = search(keptAttempts); s?.tile; s = s.previous) tiles.unshift(s.tile);
    if (tiles.length) return tiles;
  }
  return stackTiles(texts, order);
}

// no layout found: one full-width box per row
function stackTiles(texts: string[], order = [...texts.keys()]): BentoTile[] {
  return order.map((index, position) => ({
    index,
    column: 0,
    row: position * MIN_ROW_SPAN,
    colSpan: COLUMNS,
    rowSpan: MIN_ROW_SPAN,
  }));
}
