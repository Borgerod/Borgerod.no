"use client";
import { Handset } from "@gravity-ui/icons";
import { Button, cn } from "@heroui/react";
import { Turnstile } from "@marsidev/react-turnstile";
import { useCallback, useState } from "react";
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

export default function CallMeButton() {
  /* number only arrives from /api/phone after a passed bot check */
  const [phoneNumber, setPhoneNumber] = useState<string | null>(null);
  const [status, setStatus] = useState<PhoneStatus>("idle");

  const device = useDevice();
  const phoneUrl = phoneNumber
    ? device === "mobile"
      ? `tel:${phoneNumber}`
      : `https://web.whatsapp.com/send?phone=${phoneNumber}&text=${encodeURIComponent("")}`
    : undefined;

  const fetchPhoneNumber = useCallback(async (token: string) => {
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
  }, []);

  /*
    !BUG (3.0): (which also applies here, unverified if it is still the case) when it is open and you click out of the windows, then back in again. it becomes unclosable.
  */
  return (
    <div id="call-me-button" className="group relative inline-flex">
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
            "min-w-7",
            "min-h-7",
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
              <Modal.CloseTrigger className="bg-transparent text-secondary hover:text-primary" />
              {phoneNumber ? (
                <span id="call-me-number">
                  Call me on:{" "}
                  <a
                    id="call-me-number-link"
                    href={phoneUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline"
                  >
                    {phoneNumberAutoFormat(phoneNumber)}
                  </a>
                </span>
              ) : (
                <>
                  <span id="call-me-status">
                    {status === "error"
                      ? "Could not verify. Please try again later."
                      : "Checking that you are human…"}
                  </span>
                  <Turnstile
                    id="call-me-turnstile"
                    siteKey={TURNSTILE_SITE_KEY}
                    injectScript={false}
                    options={{
                      action: "phone-number",
                      appearance: "interaction-only",
                    }}
                    onSuccess={fetchPhoneNumber}
                    onError={() => setStatus("error")}
                  />
                </>
              )}
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>
    </div>
  );
}
