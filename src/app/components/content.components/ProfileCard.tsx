"use client";
import { Avatar, Button, Card, cn } from "@heroui/react";
import { useRouter } from "next/navigation";
import CallMeButton from "./CallMeButton";
import { ComponentBaseProps } from "@/lib/types";
import { useMode } from "@/lib/Providers";
export default function ProfileCard({ className }: ComponentBaseProps) {
  /* used by: profile-image-masking */
  const circleDiameter = 60;
  const circleRadius = Math.round(circleDiameter / 2);
  const rectangleHeight = Math.round((circleDiameter * 2) / 3);
  const rectangleWidth = Math.round((((circleDiameter * 16) / 9) * 2) / 3);
  const router = useRouter();
  const mode = useMode();

  return (
    <Card
      id="profile-card"
      className={cn(
        "gap-5",
        "md:gap-1", // small fixed gap; extra space is spread inside #bio-row

        "left-0",
        "w-full",
        "unset-glass",
        "unset-card",

        "md:w-[calc(100%+3rem)]",
        "md:-left-10",
        "md:card",
        "md:flex",
        "md:flex-col",
        "md:h-full",
        "md:glass",
        "md:glass-upper",

        "grid",
        "grid-cols-subgrid",
        "grid-rows-subgrid",
        className,
      )}
    >
      <Card.Header
        id="profile-image-row"
        className={cn(
          "w-full",
          "flex-1",
          "min-h-0",
          "flex",
          "justify-center",
          "items-center",
          "overflow-hidden",
          "min-h-fit",
          // phone: no height limit. The row holds the image and the name under it, which is taller than this limit.
          // Safari then lets the limit win over min-h-fit (Chrome does the opposite), which leaves spare room in the column that ends up in the stat card.
          "sm:max-h-50",
          "gap-4",
          "col-start-1",
          "col-span-2",
          "row-start-",
          "row-span-",
          "sm:col-start-1",
          "sm:col-span-1",
          "sm:row-start-",
          "sm:row-span-",
          "text-center",
          "sm:text-start",
          "",
          "",
        )}
      >
        <Avatar className="contents">
          <svg
            id="profile-image"
            className={cn(
              "w-full",
              "h-auto",
              "max-w-full",
              "max-h-full",
              "aspect-square",
              "max-h-50",
              "lg:max-h-[clamp(6.5rem,100dvh-29.5rem,12.5rem)]", // short screens: a smaller image leaves room for the text
              "",
              "",
            )}
            viewBox={`0 0 ${rectangleWidth} ${rectangleWidth}`}
          >
            <defs>
              <mask id="profile-image-mask-group" className="mask-type-alpha">
                <rect
                  // top-part: this is the exclution layer that keeps the head peaking out
                  x={0}
                  y={0}
                  width={rectangleWidth}
                  height={rectangleHeight}
                  fill="white"
                />
                <circle
                  // bottom-part: this is the actual masking layer that masks the circle shape of the image.
                  cx={rectangleWidth / 2}
                  cy={rectangleWidth - circleRadius}
                  r={circleRadius}
                  fill="white"
                />
              </mask>
            </defs>
            <circle
              // background: this is the background and the "visual container" of the image, that the head is peaking out of.
              cx={rectangleWidth / 2}
              cy={rectangleWidth - circleRadius}
              r={circleRadius}
              className="fill-glass-gray-undertone"
            />

            <image
              href={mode.profileImage}
              width={rectangleWidth}
              height={rectangleWidth}
              mask="url(#profile-image-mask-group)"
            />
          </svg>
        </Avatar>
        <div id="header-content header-text-wrapper" className="">
          <Card.Title className="self-start font-normal text-md md:text-[14px] lg:text-lg">
            ALEKSANDER BORGERØD
          </Card.Title>
          <Card.Description className="self-start text-xs  font-light text-green-dark">
            Full-Stack Developer | Business Admin.
          </Card.Description>
        </div>
      </Card.Header>

      <Card.Content
        id="bio-row"
        className={cn(
          "row-span-1",
          "overflow-hidden",
          "text-xs",
          "h-fit",
          "justify-self-start",

          //> NEW CHANGES
          "col-start-",
          "col-span-full",
          "row-start-2",
          "row-span-1",
          "md:col-span-",
          "md:row-span-2",
          // dynamic spacing: free space spreads around paragraphs, shrinks to the base gap when tight
          "md:justify-evenly",
          "gap-4", // same as the old blank line between paragraphs
          "md:gap-1", // minimum gap when tight
          "",
          "",
        )}
      >
        <p id="bio-intro-paragraph" className="font-light">
          With a broad knowledge in
          <span className="text-green-dark"> development</span> and
          <span className="text-green-dark"> business</span>, spanning
          statistics, marketing and design, I am the perfect fit for your
          company.
        </p>
        <p id="bio-worker-paragraph" className="font-light">
          A <span className="text-green-dark">diligent</span> worker,
          <span className="text-green-dark"> eager </span>
          to make a meaningful impact and grow alongside your team. Planning
          for the long run, I seek the stability of long-term employment.
          Social by nature, I thrive on building lasting connections. Life is
          better in good company.
        </p>
        <p id="bio-closing-paragraph" className="tracking-wide font-light text-green-dark">
          So, with{" "}
          <span className="text-green-dark">good solutions</span>{" "}
          and a <span className="text-green-dark">driven vigor</span>,
          I am confident I am the one you are looking for.
        </p>
      </Card.Content>

      <Card.Footer
        id="contact-buttons-row"
        aria-label="contact"
        className={cn(
          "flex",
          "gap-2",
          "overflow-visible",
          "xl:w-full",
          "w-full",
          "justify-end",
          "xl:justify-between",
          "h-fit",
          "col-span-full",
          "md:col-span-",
          "row-start-3",
          "max-sm:mt-5", // phone: with the card's gap-5 this makes the room above the buttons equal the gap between sections (gap-y-10 in page.tsx)
        )}
      >
        <Button
          id="email-button"
          aria-label="opens users email provider"
          type="button"
          onClick={() => router.push("mailto:a.borgerod@gmail.com")}
          isIconOnly
          className={cn(
            "bg-glass-gray-dark hover:bg-glass-gray-dark-hover",
            "rounded-card-inset", // inner corner: card corner - card padding
            "transition hover:scale-105", // grow whole button on hover
            "text-accent-foreground", //*due to the thin weight, the color of "text-accent-foreground" visually looks identical to "text-accent-foreground-muted"
            "text-sm!",
            "font-light",
            "lg:text-base lg:w-full lg:h-full",
            "lg:min-w-none",
            "lg:min-h-none",
            "lg:aspect-auto",
            "h-full",
            "w-fit",
            "min-w-7 max-lg:min-w-11", // mobile: same size as the social buttons (min-h-11), the site standard
            "min-h-7 max-lg:min-h-11",
            "aspect-square",
            "p-2",
            "xl:px-auto",
            "text-base lg:w-full lg:h-full",
            "xl:w-full! xl:min-w-0",
            "min-w-none",
            "min-h-none",
            "aspect-auto",
            "w-full",
            "",
            "",
          )}
        >
          <span className="hidden sm:contents md:hidden lg:contents">
            Send me an e-mail
          </span>
          <span className="contents sm:hidden md:contents lg:hidden">
            E-mail
          </span>
        </Button>
        <CallMeButton />
      </Card.Footer>
    </Card>
  );
}
