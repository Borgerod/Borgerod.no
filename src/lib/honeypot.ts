import { randomInt } from "node:crypto";
import config from "@/data/honeypot.json";
import { redis } from "@/lib/redis";
import { HoneypotStats } from "@/lib/types";

/*
  Honeypot, Project Honey Pot method (https://www.projecthoneypot.org/):
    1. every page view gets its own bait email address, hidden from humans (HoneypotBait.tsx)
    2. who got which address is logged here
    3. mail sent to a bait address reaches /api/honeypot/mail, which looks up who it was issued to

  All lists and settings live in src/data/honeypot.json.
*/

export type BaitVisitor = {
  ip: string;
  country: string;
  userAgent: string;
  at: string;
};

export type BaitCatch = {
  address: string;
  at: string;
  from: string;
  subject: string;
  senderIp: string;
  issuedTo: BaitVisitor[];
};

/* one database is shared by production, preview and local dev: keep their data apart */
const PREFIX = `hp:${process.env.VERCEL_ENV ?? "development"}`;
const KEY = {
  bait: (local: string) => `${PREFIX}:bait:${local}`,
  burned: `${PREFIX}:burned`,
  catches: `${PREFIX}:catches`,
  stats: `${PREFIX}:stats`,
};

const REUSE_AFTER_SECONDS = config.reuseAfterDays * 24 * 60 * 60;
const BURNED_REFRESH_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 10;
const MAX_CATCHES = 1000;
const MAX_FIELD_LENGTH = 200;

const reserved = new Set(config.reserved.map((local) => local.toLowerCase()));
const neverAlone = new Set(config.neverAlone);

/* word orders per tier: n = one of my name forms, w = a word */
const TIERS: ("n" | "w")[][][] = [
  [["n"], ["w"]],
  [["n", "w"], ["w", "n"], ["w", "w"]],
  [["n", "w", "w"], ["w", "n", "w"], ["w", "w", "n"], ["w", "w", "w"]],
];

/* addresses that already caught a bot are never issued again (spam lists live for years) */
let burned = new Set<string>();
let burnedLoadedAt = 0;

const pick = <T>(list: T[]): T => list[randomInt(list.length)];

function pickTier(): ("n" | "w")[][] {
  const total = config.tierWeights.reduce((sum, weight) => sum + weight, 0);
  let roll = randomInt(total);
  const index = config.tierWeights.findIndex((weight) => (roll -= weight) < 0);
  return TIERS[index];
}

function buildLocalPart(): string | null {
  const parts = pick(pickTier()).map((kind) =>
    pick(kind === "n" ? config.names : config.words),
  );
  if (new Set(parts).size !== parts.length) return null; // same word twice
  if (parts.length === 1 && neverAlone.has(parts[0])) return null; // spammers guess these without scraping
  const local = parts.join(config.separator);
  if (reserved.has(local) || burned.has(local)) return null;
  return local;
}

export const isReserved = (local: string) => reserved.has(local.toLowerCase());

export const toAddress = (local: string) => `${local}@${config.domain}`;

/* the part before @, lowercased, or null when the address is not on my domain */
export function toLocalPart(address: string): string | null {
  const [local, domain, ...rest] = address.trim().toLowerCase().split("@");
  return local && domain === config.domain && rest.length === 0 ? local : null;
}

/* makes a new bait address. No database call: safe to use while rendering */
export function createBait(): string | null {
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const local = buildLocalPart();
    if (local) return local;
  }
  return null;
}

/* logs who got the bait. Call inside after(), so the page is never slowed down */
export async function logBait(local: string, visitor: BaitVisitor) {
  if (!redis) return;
  try {
    const pipeline = redis.pipeline();
    pipeline.lpush(KEY.bait(local), visitor);
    pipeline.expire(KEY.bait(local), REUSE_AFTER_SECONDS);
    pipeline.hincrby(KEY.stats, "issued", 1);
    if (Date.now() - burnedLoadedAt > BURNED_REFRESH_MS) {
      pipeline.smembers(KEY.burned);
      const results = await pipeline.exec();
      burned = new Set(results.at(-1) as string[]);
      burnedLoadedAt = Date.now();
    } else {
      await pipeline.exec();
    }
  } catch (error) {
    console.error("[honeypot] could not log bait", error);
  }
}

/* mail arrived at a bait address: save it together with everyone the address was issued to */
export async function recordCatch(
  local: string,
  mail: Pick<BaitCatch, "from" | "subject" | "senderIp">,
) {
  if (!redis) return;
  const issuedTo = await redis.lrange<BaitVisitor>(KEY.bait(local), 0, -1);
  const caught: BaitCatch = {
    address: toAddress(local),
    at: new Date().toISOString(),
    from: mail.from.slice(0, MAX_FIELD_LENGTH),
    subject: mail.subject.slice(0, MAX_FIELD_LENGTH),
    senderIp: mail.senderIp.slice(0, MAX_FIELD_LENGTH),
    issuedTo,
  };
  const pipeline = redis.pipeline();
  pipeline.lpush(KEY.catches, caught);
  pipeline.ltrim(KEY.catches, 0, MAX_CATCHES - 1);
  pipeline.sadd(KEY.burned, local);
  pipeline.hincrby(KEY.stats, issuedTo.length > 0 ? "caught" : "unknown", 1);
  await pipeline.exec();
}

/* public counters for the stat card: baits handed out and scrapers caught (spam reached a bait) */
export async function getHoneypotStats(): Promise<HoneypotStats | null> {
  if (!redis) return null;
  const stats = await redis.hgetall<Partial<HoneypotStats>>(KEY.stats);
  return { issued: stats?.issued ?? 0, caught: stats?.caught ?? 0 };
}
