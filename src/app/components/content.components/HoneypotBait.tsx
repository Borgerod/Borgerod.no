import { after } from "next/server";
import { headers } from "next/headers";
import config from "@/data/honeypot.json";
import { createBait, logBait, toAddress } from "@/lib/honeypot";

/*
  Honeypot bait: a unique email address per page view plus a fake phone number, in the HTML
  but hidden from humans. Scrapers that read the page code pick them up instead of the real ones.
  Mail sent to the bait address lands in /api/honeypot/mail.
  Never shown, never focusable, never read by screen readers, kept out of Google snippets.
*/
export default async function HoneypotBait() {
  const local = createBait();
  if (!local) return null;

  const requestHeaders = await headers();
  const visitor = {
    ip: requestHeaders.get("x-real-ip") ?? "",
    country: requestHeaders.get("x-vercel-ip-country") ?? "",
    userAgent: (requestHeaders.get("user-agent") ?? "").slice(0, 200),
    at: new Date().toISOString(),
  };
  after(() => logBait(local, visitor));

  const address = toAddress(local);
  return (
    <div id="honeypot-bait" hidden aria-hidden="true" data-nosnippet>
      <a id="honeypot-bait-email" href={`mailto:${address}`} tabIndex={-1}>
        {address}
      </a>
      <a id="honeypot-bait-phone" href={`tel:${config.phone}`} tabIndex={-1}>
        {config.phone}
      </a>
    </div>
  );
}
