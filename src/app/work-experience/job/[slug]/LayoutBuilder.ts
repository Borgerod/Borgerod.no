import type { JobItem, LayoutType } from "@/lib/types";
import { BentoBoxBuilder } from "./BentoBoxBuilder";

// ponytail: card heights are estimated from text length and the fixed sizes below, not measured
// in the browser. Tuned against desktop screenshots (within ~5%). If fonts or paddings change,
// retune these numbers, or measure the real cards on the client.
const FULL = 888; // main width: md:max-w-4xl (896px) minus md:px-1
const GAP = 20; // md:gap-5 between the big cards
const HALF = (FULL - GAP) / 2;
const PAD = 32; // big card p-4, both sides
const CHAR = 7.7; // average px per character of body text, incl. word-wrap waste
const LINE = 24; // body line height

function textHeight(length: number, width: number): number {
  return Math.max(1, Math.ceil((length * CHAR) / width)) * LINE;
}

function jobHeight(job: JobItem, width: number): number {
  /* estimated px height of JobCard at a given card width */
  const inner = width - PAD;
  let toolLines = 1;
  let x = 0;
  for (const tool of job.tools) {
    const chip = tool.length * 6 + 28; // chip text + chip padding + gap
    if (x > 0 && x + chip > inner - 8) {
      toolLines++;
      x = 0;
    }
    x += chip;
  }
  const description = job.description
    .split(/\. |;|:/)
    .reduce((h, p) => h + textHeight(p.length, inner - 16) + 16, 0); // p-2 per paragraph
  // 284: title, employer/period/location, languages and paddings (measured)
  return 284 + toolLines * 20 + 28 + description;
}

function bentoHeight(items: string[], width: number): number {
  /* estimated px height of an Achievements/Responsibilities card at a given card width */
  const cell = (text: string, w: number) => textHeight(text.length, w - 26) + 26; // p-3 + border
  let height = PAD + 28 + 12; // paddings + heading + mb-3
  for (const row of BentoBoxBuilder(items, width < FULL)) {
    const frs = row.items.map((i) => (Array.isArray(i.span) ? 1 : i.span));
    const frTotal = frs.reduce((a, b) => a + b, 0);
    const free = width - PAD - 8 * (frs.length - 1); // gap-2 between cells
    const rowHeight = Math.max(
      ...row.items.map((item, i) => {
        const w = (free * frs[i]) / frTotal;
        if (!Array.isArray(item.span)) return cell(item.text as string, w);
        // nested stack: cells at text height, gap-2 between them
        const texts = item.text as string[];
        return (
          texts.reduce((h, t) => h + cell(t, w), 0) + 8 * (texts.length - 1)
        );
      }),
    );
    height += 12 + rowHeight;
  }
  return height;
}

function isWithinthreshold(
  threshold: number,
  checkVal: number,
  limit: number,
): boolean {
  /* Gets the difference between two arrays (%), then compares the difference to a provided threshold (%) => boolean*/
  return Math.abs(checkVal - limit) / Math.max(checkVal, limit) < threshold;
}

export default function LayoutBuilder(job: JobItem) {
  // "length" = estimated card height in px, at the half-page width the cards compete at
  const lengthLimit = jobHeight(job, HALF);
  const defaultLayout: LayoutType = {
    mainLayout:
      "flex flex-col md:grid md:grid-cols-2 grid-cols-2 md:space-y-5 md:gap-5",
    jobCardLayout: "col-span-1 row-span-1 row-span-2",
    achiCardLayout: "col-start-2 row-start-3 col-span-1 row-span-1",
    respCardLayout: "col-start-2 row-start-4 col-span-1 row-span-1",
  };

  const layout: LayoutType = {
    mainLayout: "",
    jobCardLayout: "",
    achiCardLayout: "",
    respCardLayout: "",
  };

  const achiCard = bentoHeight(job.achievements, HALF);
  const respCard = bentoHeight(job.responsibilities, HALF);
  const both = achiCard + respCard + GAP;

  const threshold_RAcards = 0.3;
  const threshold_jobcard = 0.15;
  const threshold_both = 0.1;

  if (!isWithinthreshold(threshold_both, both, lengthLimit)) {
    if (isWithinthreshold(threshold_jobcard, achiCard, lengthLimit)) {
      if (isWithinthreshold(threshold_jobcard, respCard, lengthLimit)) {
        // 2.1.1: both fit individually but not together → achi fills gap, resp goes full-width below
        layout.mainLayout =
          "flex flex-col md:grid md:grid-cols-2 grid-cols-2 md:space-y-5 md:gap-5";
        layout.jobCardLayout = "";
        // no row-span-2 here: it collides with the full-width card on row 4 and gets pushed below it
        layout.achiCardLayout = "";
        layout.respCardLayout = "row-start-4 col-span-2";
      } else {
        // 2.1.2 (UPWORK): achiCard fits, respCard is too big
        // jobCard col-1 + achiCard col-2 on same row, respCard full-width below
        layout.mainLayout =
          "flex flex-col md:grid md:grid-cols-2 grid-cols-2 md:space-y-5 md:gap-5";
        layout.jobCardLayout = "";
        layout.achiCardLayout = "";
        layout.respCardLayout = "row-start-4 col-span-2";
      }
    } else {
      if (isWithinthreshold(threshold_jobcard, respCard, lengthLimit)) {
        // 2.2.1: respCard fits, achiCard is too big
        // jobCard col-1 + respCard col-2 on same row, achiCard full-width below
        layout.mainLayout =
          "flex flex-col md:grid md:grid-cols-2 grid-cols-2 md:space-y-5 md:gap-5";
        layout.jobCardLayout = "";
        layout.achiCardLayout = "row-start-4 col-span-2";
        layout.respCardLayout = "";
      } else {
        if (isWithinthreshold(threshold_RAcards, respCard, achiCard)) {
          // 2.2.2.1: resp ≈ achi in size → jobCard spans full width, both below side by side
          layout.mainLayout =
            "flex flex-col md:grid md:grid-cols-2 grid-cols-2 md:space-y-5 md:gap-5";
          layout.jobCardLayout = "col-span-2";
          layout.achiCardLayout = "row-start-4";
          layout.respCardLayout = "row-start-4";
        } else {
          // 2.2.2.2: nothing fits together → stack everything in one column
          layout.mainLayout = "flex flex-col md:space-y-5 md:gap-5";
          layout.jobCardLayout = "";
          // col-span-2 does nothing in flex; it tells the bento cards they are full width (not halved)
          layout.achiCardLayout = "col-span-2";
          layout.respCardLayout = "col-span-2";
        }
      }
    }
  } else {
    return defaultLayout;
  }

  if (!layout.mainLayout) return defaultLayout;

  return layout;
}
/* >  ALGORITHM DESCRIBED IN WORDS: 
There are 'three' components being moved around in layout: ['jobCardLayout', 'achiCardLayout', 'respCardLayout'].
Where: 
- 'Two' compoents being lengthChecked: ['AchievementsCard', 'ResponsibilitiesCard'].
- Then compared to 'one' component: ['jobCard'].

NOTE: the term "length" is reffering to the "total length of strings in the components dataset, rounded in 100s" [ref: totalArrayLength]

NOTE: for convenience, ["AchievementsCard", "ResponsibilitiesCard"] 
      will be reffered to as: ["AchiCard", "RespCard"]

  Requirements: 
  - None of the components are allowed to "stretch", they must allways be "fitting", (some stretching is allowed, dictated by threshold-%). 
  - The total string-length of 'items in col-1' and 'items in col-2' must be equal, within a certain threshold-%, [ref: isWithinthreshold].
  - When changing layout: prefer to minimize deviation from the default layoutm, and try to maintain the original composure. e.g.: prefer making one change instead of two. This is for seo puposes and visual harmony. 



  NOTE: the 'x.0' is the if-statement, where 'x.1' is the 'true-case' and 'x.2' is the 'false-case'. 
  NOTE: When movinng card_A to "row-start-4", you have to set card_B to "row-span-2" to fill the gap that card_A left behind.
        jobCard gets set to "col-span-2", when [card_A, card_B] gets set to "row-start-4"
  NOTE: for simplicity, when nothing fits and we are going to set all cards to its own row, were just scraping "grid" setting the parent to "flex flex-col" instead.
  
  *(FALLBACK | DEFAULT) were starting with the FALSE and ending with TRUE cause it creates a cleaner logic in my opinion. 
  >0. (check 'both' DONT fits 'jobCard') NOT isWithinthreshold(threshold, [job.achievements + job.responsibilities], lengthLimit) 
   2. CASE - [] fits, but [_threshold_jobcard'both'] does not -> Current layout DONT fit, replace Default/Fallback.
     >2.0. (check 'achiCard' fits 'jobCard'): isWithinthreshold(threshold, job.achievements_threshold_jobcard, lengthLimit) 

      2.1 CASE - ['achiCard'] fits, but ['both'] does not.
        >2.1.0 (check 'respCard' fits 'jobCard'): isWithinthreshold(threshold, job.responsibilities, lengthLimit) 
          2.1.1 CASE - ['achiCard'_threshold_jobcard, 'respCard'] fits, but ['both'] does not -> Can be either, prefer moving respCard, set respCard to "row-start-4", set achiCard to "row-span-2". (prefer moving respCard to change default layout as little as possible)
          2.1.2 CASE - ['achiCard'] fits, but ['respCard', 'both'] does not -> set respCard to "row-start-4", set achiCard to "row-span-2".

      2.2 CASE - [] fits, but ['achiCard', 'both'] does not.
        >2.2.0 (check 'respCard' fits 'jobCard'): isWithinthreshold(threshold, job.responsibilities, lengthLimit) 
          2.2.1 CASE - ['respCard'] fit_threshold_jobcards, but ['achiCard', 'both'] does not -> set achiCard to "row-start-4", set respCard to "row-span-2".
          2.2.2 CASE - [] fits, but ['respCard', 'achiCard', 'both'] does not -> (choice: ['respCard', 'achiCard'] to "row-start-4" || "flex flex-col")
          >2.2.2.0 (check 'respCard' fits 'achiCard' ) isWithinthreshold(threshold, job.responsibilities, job.achievements)
            2.2.2.1 CASE - 'respCard' === 'achiCard' -> can be together, ['respCard', 'achiCard'] to "row-start-4", set 'jobCard' to "col-span-2".
            2.2.2.2 CASE - 'respCard' =/= 'achiCard' -> cant be together, set parent to "flex flex-col".

  1. CASE - ['both'] fits, but [] does not -> Current layout DO fit, keep Default/Fallback.
*/
