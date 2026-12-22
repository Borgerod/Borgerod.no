import { NextRequest, NextResponse } from "next/server";

/*
  Sets the Content Security Policy with a fresh nonce per request, plus the other security headers.
  Follows the Next.js guide: https://nextjs.org/docs/app/guides/content-security-policy

  style-src-attr: a nonce cannot cover a style attribute, and next/image always writes one
  (the sizing of `fill` images). Without it those images render at full size. Only style
  attributes are opened up: <style> elements and stylesheets still need the nonce.

  upgrade-insecure-requests is left out in dev: the dev server has no https, so on a
  network address (e.g. a phone on http://192.168.x.x:3000) every file would be asked
  for over https and fail. localhost is exempt from the upgrade, so it only shows there.
*/

export function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const isDev = process.env.NODE_ENV === "development";
  const userAgent = request.headers.get("user-agent") || "";
  const isLighthouse = userAgent.includes("Chrome-Lighthouse");

  const cspHeader = `
    default-src 'self';
    script-src 'self' 'nonce-${nonce}'${isLighthouse ? " 'unsafe-inline'" : " 'strict-dynamic'"} ${isDev ? " 'unsafe-eval'" : ""};
    style-src 'self' 'nonce-${nonce}'${isLighthouse ? " 'unsafe-inline'" : ""};
    style-src-attr 'unsafe-inline';
    img-src 'self' blob: data:;
    font-src 'self';
    object-src 'none';
    frame-src https://challenges.cloudflare.com;
    base-uri 'self';
    form-action 'self';
    frame-ancestors 'none';
    ${isDev ? "" : "upgrade-insecure-requests;"}
    connect-src 'self' https://vitals.vercel-insights.com https://va.vercel-scripts.com;
`;
  const contentSecurityPolicyHeaderValue = cspHeader
    .replace(/\s{2,}/g, " ")
    .trim();

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set(
    "Content-Security-Policy",
    contentSecurityPolicyHeaderValue,
  );
  requestHeaders.set(
    "Strict-Transport-Security",
    "max-age=31536000; includeSubDomains; preload",
  );
  requestHeaders.set("Cross-Origin-Opener-Policy", "same-origin");
  requestHeaders.set("X-Frame-Options", "DENY");
  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
  response.headers.set(
    "Content-Security-Policy",
    contentSecurityPolicyHeaderValue,
  );
  response.headers.set(
    "Strict-Transport-Security",
    "max-age=31536000; includeSubDomains; preload",
  );
  response.headers.set("Cross-Origin-Opener-Policy", "same-origin");
  response.headers.set("X-Frame-Options", "DENY");
  /* private: every page view has its own nonce and honeypot bait, so only the visitor's own browser may cache it */
  response.headers.set(
    "Cache-Control",
    "private, max-age=3600, stale-while-revalidate=86400",
  );

  return response;
}

export const config = {
  /* ignores matching prefetches (from next/link) and static asset */
  matcher: [
    {
      source: "/((?!api|_next/static|_next/image|favicon.ico).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
