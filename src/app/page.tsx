import { cn, Separator } from "@heroui/react";
import ProfileCard from "./components/content.components/ProfileCard";
import StatCard from "./components/content.components/StatCard";
import WorkHistoryCard from "./components/content.components/WorkHistoryCard";
import PortfolioCard from "./components/content.components/PortfolioCard";
import SocialLinksCard from "./components/content.components/SocialLinksCard";
import ListCards from "./components/content.components/ListCards";
import GlassParentCard from "./components/content.components/GlassParentCard.container";
import { headers } from "next/headers";

export default async function Home() {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  return (
    <main
      id="main container grid"
      className={cn(
        "w-full",
        "pt-5 sm:py-5", // phone: no gap at the bottom, the Links band ends the page
        "max-sm:border-x-0 max-sm:border-b-0", // phone: no line beside or under the full-width bands
        "pl-(--page-pad-left) pr-(--page-pad-right)", // phone: side padding, clear of the camera notch when held sideways (globals.css)
        "sm:px-30",
        "sm:px-20",
        "md:px-5",
        "md:py-0",
        "h-fit",
        "md:h-175",
        // laptops: shrink with the screen height so everything fits without scrolling (scrolls only below the minimum)
        "lg:h-[clamp(34.5rem,100dvh-2rem,43.75rem)]",
        "md:my-4", // the cards never touch the screen edge
        "xl:max-w-4xl",
        "lg:max-w-4xl",
        "lg:max-w-5xl",
        "xl:max-w-5xl",
        "gap-5",
        "lg:gap-10",
        "md:unset-glass",
        // manual extention to unset glass (idk why)
        "md:border-none",
        "md:outline-none",
        "md:outline-offset-0",
        "md:backdrop-filter-none",

        "glass",
        "backdrop-blur-xl",
        "glass-upper",

        /* * grid * */
        "grid",
        "md:grid-cols-[3fr_2fr]",
        "grid-cols-1",

        "",
        "",
        "",
      )}
    >
      <GlassParentCard
        /* NOTE: this is a special contaier that contains a glass-effect-overlay, read more in the component */

        id="left-side-container | mobile:top-side-container"
        className={cn(
          "unset-glass",
          "unset-card",
          "gap-y-10",
          "sm:gap-y-5",
          "sm:gap-y-10",
          "md:pl-10",
          "md:py-4",
          "gap-x-5",

          /* * grid placement * */
          "md:grid",
          "flex flex-col",

          /* * grid * */
          "grid",
          "grid-cols-subgrid",
          "sm:grid-cols-[3fr_5fr]",
          "lg:grid-cols-[2fr_3fr]",
          "xl:grid-cols-[2fr_3fr]",

          "grid-rows-[auto_auto_auto]",
          "sm:grid-rows-[auto_1fr_auto]",

          "",
          "",
        )}
      >
        <ProfileCard
          className={cn(
            /* * grid placement * */
            "col-span-1",
            "row-start-",
            "row-span-full",
            "col-span-full",

            "md:col-start-1",
            "md:col-span-1",
            "md:row-span-full",
            "",
            "",
          )}
        />
        <Separator
          variant="secondary"
          className=" w-full bg-glass-gray-dark flex sm:hidden"
        />
        <StatCard
          className={cn(
            /* * grid placement * */
            "col-span-full",
            "row-start-",
            "row-span-1",

            "sm:col-start-2",
            "sm:col-span-1",
            "sm:row-start-1",
            "sm:row-span-1",

            "md:col-start-2",
            "md:col-span-1",
            "md:row-start-1",
            "md:row-span-1",
            "",
          )}
        />
        <Separator
          variant="secondary"
          className=" w-full bg-glass-gray-dark flex sm:hidden"
        />
        <WorkHistoryCard
          className={cn(
            /* * grid placement * */
            "col-span-full",

            "md:row-start-3",
            "md:col-start-2",
            "md:col-span-1",
            "",
            "",
          )}
        />
      </GlassParentCard>

      <div
        id="right-side-container |mobile:bottom-side-container"
        className={cn(
          "md:col-start-2",
          "col-start-1",
          "min-h-100",
          "h-full",
          "w-full",

          /* * grid * */
          "grid",
          "sm:grid-cols-[auto_1fr]",
          "grid-cols-subgrid",
          "md:grid-rows-[auto_minmax(0,1fr)]",
          "grid-rows-[auto_auto_auto_auto]",
          "gap-5",
          "md:gap-x-3 lg:gap-x-5",
          "h-full!",
          /*
            NOTE:
                I think its because visually right-side-container look like its in the left side of GlassParentCard, but they start off as stacked on top of eachother, then assigned to possitions. 
                so: thenever the animation effect happens in right-side-container (aka button hover effects etc...), then it in some way resets the calculation, leading it to momentarily go back to its start position, by that i mean the element itself, and not its styling, so visually it looks like it is remaining in its itended position, but in reality the element is back to start (phantom element).
                and the phantom-element's position is: (X,Y position) exactly where GlassParentCard is placed, (Z position) ontop of GlassParentCard(visual-overlay) but underneath ProfileCard.
                that is why the bug only stops blurring the GlassParentCards edge, and nothing else. because it is not, it is in fact not blurring THIS elements edge.
                and that is also why it is fixable by either changing the z-position to behind the GlassParentCard, or by moving it slightly to the left. 
                to be exact and to prove my theory: 
                you can solve the issue by doing this; "-translate-x-26" (shift to the right) -> which i bet is the exact width of the element
                you can solve the issue by doing this; "translate-x-5    (shift to the left)-> which i bet is the exact width of the element
                so this means that the bug happens between this area: (translate-x-4 to -translate-x-25) leads to this element to overlap.
                this makes perfect scense when you assume that this elements starts at the same position as the GlassParentCard. 
                ( 
                  in other words; 
                    the edge of SocialLinksCard is perfectly positioned on top of the edge of ProfileCards edge, making it overlap GlassParentsCard edge at translate-x-0
                    at this point and beyond "translate-x-5" this element "right-side-container" is no longer overlapping the edge of GlassParentsCard (the edge that is supposed to be blurred) , and is now within GlassParentsCard's visual overlay.
                    and going in the other direction "-translate-x-26" moves the while length of "right-side-container" outside of GlassParentsCard visual overlay.  

                    Note: that its the invisible parent element (this element) that is doing this, and not the visible children, i am only using as an example to help visualize it
                )  
                so we have three options to solve this. 
                "-translate-x-26", //! this one is creating too much disturbance. 
                "translate-x-5", //* this one creates disturbance but less so.
                "-z-1", //* this one creates no disturbance but introduced another bug BUG-[1.2]
                > BUG-[1.2] : very similar to [1.0] hovering scrollbar gives a flickering white-box-effect on the leftside of GlassParentsCard visual-overlay.
                  note that translating "translate-x-[_some_number] moves the white-box-effect.
                  white-box-effect: similar [1.1] this could be some parent color showing through 
                  note: setting z-axis deeper than -1 does not help and setting it higher than -1 obviously breaks [1.1] solution.

                  test: adding 'transform-gpu,-border.. etc' to see if that helps. 
                    >result: it had not effect on the bug

                  test: adding transform-x-5 in right-side-container, then adding -transform-x-5 for all of its children
                    >result: this only reverted the solution (aka had no effect on the bug)

                  test: adding transform-x-5 in right-side-container, then removing 5 from the gap-5 for the parent. 
                    >result: this only reverted the solution (aka had no effect on the bug)
            */

          "",
          "",
        )}
      >
        <PortfolioCard
          className={cn(
            /* * grid placement * */
            "col-start-1",
            "col-span-full",
            "row-start-1",
            "row-span-1",

            "sm:col-start-1",
            "sm:col-span-full",
            "sm:row-start-",
            "sm:row-span-",

            // phone: a full-width band, edge to edge (the negative margin cancels the page's side padding), sharp corners.
            // Its own side padding is the same value, so its content lines up with the page
            "max-sm:-ml-(--page-pad-left) max-sm:-mr-(--page-pad-right)",
            "max-sm:pl-(--page-pad-left) max-sm:pr-(--page-pad-right)",
            "max-sm:rounded-none",
            "max-sm:py-8", // taller band
            "max-sm:bg-glass-black", // darker, still see-through: the dark glass colour (as glass-black cards)
            "",
          )}
        />

        <SocialLinksCard
          className={cn(
            /* * grid placement * */
            "col-start-1",
            "col-span-full",
            "row-start-4",
            "row-span-1",
            "sm:col-start-1",
            "sm:col-span-1",
            "sm:row-start-2",
            "sm:row-span-full",
            // phone: a full-width band, edge to edge (the negative margin cancels the page's side padding), sharp corners.
            // Its own side padding is the same value, so its content lines up with the page
            "max-sm:-ml-(--page-pad-left) max-sm:-mr-(--page-pad-right)",
            "max-sm:pl-(--page-pad-left) max-sm:pr-(--page-pad-right)",
            "max-sm:w-auto",
            "max-sm:rounded-none",
            "max-sm:py-8", // taller band
            "max-sm:bg-(--links-band)", // solid colour (globals.css)
            // edge line only on top: the band runs off the screen left and right, and into Safari's zone below
            // (the outline is a line on all four sides, so it goes too)
            "max-sm:border-x-0 max-sm:border-b-0 max-sm:outline-0",
            // the page height is not a whole number, so a hair of the background photo showed under the band:
            // the band's colour runs one step past its bottom edge (replaces the drop shadow, which fell off-screen anyway)
            "max-sm:shadow-[0_1px_0_var(--links-band)]",
            // phone: this card sits under the Tools and Skills lists, but comes before them in the code.
            // The browser keeps the first visible element (in code order) still when the page changes height (scroll anchoring).
            // That was this card: switching tab made a list longer, and the page scrolled down to keep this card in place (jump to the end of the list).
            // none: the browser holds on to the list's own title and tabs instead, so they stay where they are.
            "max-sm:[overflow-anchor:none]",
          )}
        />

        <ListCards
          /* the sub-grid that holds ToolCard and SkillCard (client component: has the expand/collapse state) */
          className={cn(
            /* * grid placement * */
            "col-start-1",
            "col-span-full",
            "row-start-2",
            "row-span-2",

            "sm:col-start-2",
            "sm:col-span-full",
            "sm:row-start-2",
            "sm:row-span-full",
            "",
            "",
          )}
        />
      </div>
      {/* Turnstile bot check for CallMeButton (in ProfileCard). Loaded here with the CSP nonce, as Cloudflare recommends */}
      <script
        id="cf-turnstile-script"
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        nonce={nonce}
        async
        defer
      />
    </main>
  );
}
