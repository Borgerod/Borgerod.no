import { checkRateLimit } from "@vercel/firewall";
import { after } from "next/server";
import { countSecurityEvent } from "@/lib/security";

/*
  Returns the phone number only after a passed Cloudflare Turnstile check.
  The number lives in the PHONE_NUMBER env var, never in the client bundle.

  Layers:
    1. Vercel WAF rate limit (rule with @vercel/firewall condition, ID below)
    2. Turnstile token verified server-side (siteverify)
*/

const RATE_LIMIT_ID = "phone-number";
const SITEVERIFY_URL =
  "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const MAX_TOKEN_LENGTH = 2048; // Turnstile max token length

const noStore = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  const { rateLimited } = await checkRateLimit(RATE_LIMIT_ID, { request });
  if (rateLimited) {
    return Response.json(
      { error: "Too many requests" },
      { status: 429, headers: noStore },
    );
  }

  const body = await request.json().catch(() => null);
  const token: unknown = body?.token;
  if (
    typeof token !== "string" ||
    token.length === 0 ||
    token.length > MAX_TOKEN_LENGTH
  ) {
    return Response.json(
      { error: "Missing token" },
      { status: 400, headers: noStore },
    );
  }

  const secret = process.env.TURNSTILE_SECRET_KEY;
  const phoneNumber = process.env.PHONE_NUMBER;
  if (!secret || !phoneNumber) {
    console.error("[api/phone] TURNSTILE_SECRET_KEY or PHONE_NUMBER missing");
    return Response.json(
      { error: "Server not configured" },
      { status: 500, headers: noStore },
    );
  }

  const verification = await fetch(SITEVERIFY_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      secret,
      response: token,
      remoteip: request.headers.get("x-real-ip") ?? undefined,
    }),
  })
    .then((res) => res.json())
    .catch(() => null);

  if (!verification?.success) {
    after(() => countSecurityEvent("botsStopped"));
    return Response.json(
      { error: "Verification failed" },
      { status: 403, headers: noStore },
    );
  }

  after(() => countSecurityEvent("phoneReveals"));
  return Response.json({ phoneNumber }, { headers: noStore });
}
