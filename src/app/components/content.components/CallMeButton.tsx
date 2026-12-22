"use client";
import { Handset } from "@gravity-ui/icons";
import { FaWhatsapp } from "react-icons/fa";
import { Button, cn } from "@heroui/react";
import { Turnstile } from "@marsidev/react-turnstile";
import { useCallback, useEffect, useState } from "react";
import { useDevice } from "@/lib/Providers";
import { Modal } from "@heroui/react";
export const phoneNumberAutoFormat = (phoneNumber: string): string => {
  const hasPlus = phoneNumber.startsWith("+");
  const number = phoneNumber.trim().replace(/[^\d]/g, "");
  const formatted = number.replace(/(.{2})(?=.)/g, "$1 ");
  return (hasPlus ? "+ " : "") + formatted;
};

/* Turnstile api.js is loaded by a nonce'd <script> in app/page.tsx (CSP), so the widget must not inject its own */
const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";

type PhoneStatus = "idle" | "loading" | "error";

/* mounts only while the dialog is open: asks for the number once a token is there */
function RevealOnOpen({ reveal }: { reveal: () => void }) {
  /* braces matter: reveal returns a Promise, and React crashes if an effect returns anything but a cleanup function */
  useEffect(() => {
    reveal();
  }, [reveal]);
  return null;
}

export default function CallMeButton() {
  /*
    The human check (Turnstile) runs in the background on page load, so the token is
    usually ready before the dialog opens. The number is only asked for (/api/phone)
    when the dialog opens, so the "phone reveals" stat still counts real reveals.
  */
  const [token, setToken] = useState<string | null>(null);
  const [phoneNumber, setPhoneNumber] = useState<string | null>(null);
  const [status, setStatus] = useState<PhoneStatus>("idle");

  const device = useDevice();
  const digits = phoneNumber?.replace(/[^\d]/g, "");
  /* mobile: the phone app. Desktop: WhatsApp Web. wa.me opens the WhatsApp app on a phone */
  const callUrl = phoneNumber
    ? device === "mobile"
      ? `tel:${phoneNumber.replace(/[^\d+]/g, "")}` // no spaces: a tel: link takes digits and + only
      : `https://web.whatsapp.com/send?phone=${digits}`
    : undefined;
  const whatsappUrl = digits ? `https://wa.me/${digits}` : undefined;

  const reveal = useCallback(async () => {
    if (!token || phoneNumber || status !== "idle") return;
    setStatus("loading");
    try {
      const res = await fetch("/api/phone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: { phoneNumber: string } = await res.json();
      setPhoneNumber(data.phoneNumber);
      setStatus("idle");
    } catch {
      setStatus("error");
    }
  }, [token, phoneNumber, status]);

  /*
    !BUG (3.0): (which also applies here, unverified if it is still the case) when it is open and you click out of the windows, then back in again. it becomes unclosable.
  */
  return (
    <div id="call-me-button" className="group relative inline-flex">
      {!phoneNumber && (
        /* background human check: invisible unless Cloudflare needs a click, then it shows under the button */
        <div className="absolute top-full left-0 z-50">
          <Turnstile
            id="call-me-turnstile"
            siteKey={TURNSTILE_SITE_KEY}
            injectScript={false}
            options={{
              action: "phone-number",
              appearance: "interaction-only",
            }}
            onSuccess={setToken}
            onExpire={() => setToken(null)}
            onError={() => setStatus("error")}
          />
        </div>
      )}
      <Modal>
        <Button
          aria-label="Show phone number"
          size="sm"
          isIconOnly
          variant="tertiary"
          className={cn(
            "bg-glass-gray-dark hover:bg-glass-gray-dark-hover",
            "rounded-card-inset", // inner corner: card corner - card padding
            "transition hover:scale-105", // grow whole button on hover
            "text-sm",
            "font-thin",
            "lg:min-w-10",
            "lg:min-h-10",
            "h-full",
            "min-w-7 max-lg:min-w-11", // mobile: same size as the social buttons (min-h-11), the site standard
            "min-h-7 max-lg:min-h-11",
            "w-fit",
            "p-3!",
            "aspect-square",
            "p-2",
            "",
            "",
          )}
        >
          <Handset className="scale-x-[-1] text-accent-foreground-muted hover:text-accent-foreground" />
        </Button>
        <Modal.Backdrop>
          <Modal.Container>
            <Modal.Dialog
              id="call-me-dialog"
              className={cn(
                "glass",
                "glass-white",
                "min-h-20 flex flex-col content-center justify-self-center gap-2",
              )}
            >
              <RevealOnOpen reveal={reveal} />
              <Modal.CloseTrigger className="bg-transparent text-secondary hover:text-primary" />
              {phoneNumber ? (
                <>
                  <span id="call-me-number">
                    Call me on:{" "}
                    {/* no target="_blank" on tel: links: mobile browsers then open an empty tab instead of the phone app */}
                    <a
                      id="call-me-number-link"
                      href={callUrl}
                      {...(device !== "mobile" && {
                        target: "_blank",
                        rel: "noopener noreferrer",
                      })}
                      className="underline"
                    >
                      {phoneNumberAutoFormat(phoneNumber)}
                    </a>
                  </span>
                  <a
                    id="call-me-whatsapp-link"
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 underline w-fit"
                  >
                    <FaWhatsapp className="size-4" aria-hidden="true" />
                    Message me on WhatsApp
                  </a>
                </>
              ) : (
                <span id="call-me-status">
                  {status === "error"
                    ? "Could not verify. Please try again later."
                    : "Checking that you are human…"}
                </span>
              )}
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>
    </div>
  );
}
