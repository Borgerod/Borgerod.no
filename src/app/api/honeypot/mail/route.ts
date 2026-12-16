import { reverse, resolve4, resolve6 } from "node:dns/promises";
import { isReserved, recordCatch, toLocalPart } from "@/lib/honeypot";

/*
  Receives mail sent to any address on my domain, as a webhook from Forward Email
  (https://forwardemail.net/en/faq#do-you-support-webhooks, free plan).

  The webhook URL is public (it sits in a DNS record), so the caller is verified the way
  Forward Email documents it: the caller's IP must reverse-resolve to one of their mail
  servers, and that name must resolve back to the same IP.

  Status codes follow their docs: 200 = taken, 403/404 = reject for good (sender gets a bounce).
*/

const MAIL_SERVERS = new Set(["mx1.forwardemail.net", "mx2.forwardemail.net"]);

async function isForwardEmail(ip: string): Promise<boolean> {
  try {
    const hostnames = await reverse(ip);
    const hostname = hostnames.find((name) => MAIL_SERVERS.has(name));
    if (!hostname) return false;
    const resolve = ip.includes(":") ? resolve6 : resolve4;
    return (await resolve(hostname)).includes(ip);
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-real-ip") ?? "";
  if (!(await isForwardEmail(ip))) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  const mail = await request.json().catch(() => null);
  const recipients: unknown[] = Array.isArray(mail?.recipients)
    ? mail.recipients
    : [];
  const baits = recipients
    .map((recipient) =>
      typeof recipient === "string" ? toLocalPart(recipient) : null,
    )
    .filter((local): local is string => local !== null && !isReserved(local));

  /* only my reserved (real) addresses, which have no mailbox yet: tell the sender */
  if (baits.length === 0) {
    return Response.json({ error: "No such mailbox" }, { status: 404 });
  }

  const from: unknown = mail?.from?.text ?? mail?.session?.sender;
  const subject: unknown = mail?.subject;
  const senderIp: unknown = mail?.session?.remoteAddress;
  await Promise.all(
    [...new Set(baits)].map((local) =>
      recordCatch(local, {
        from: typeof from === "string" ? from : "",
        subject: typeof subject === "string" ? subject : "",
        senderIp: typeof senderIp === "string" ? senderIp : "",
      }),
    ),
  );
  return Response.json({ ok: true });
}
