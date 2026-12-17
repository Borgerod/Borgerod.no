import config from "@/data/security.json";
import { environment, redis } from "@/lib/redis";
import { SecurityStats } from "@/lib/types";

/*
  Counters for the "Security" page of the stat card.
  The security layers themselves are listed in src/data/security.json (same list as the README).
*/

const KEY = `security:${environment}:stats`;

export type SecurityEvent = keyof Omit<SecurityStats, "layers">;

/* adds one to a counter. Call inside after(), so the response is never slowed down */
export async function countSecurityEvent(event: SecurityEvent) {
  if (!redis) return;
  try {
    await redis.hincrby(KEY, event, 1);
  } catch (error) {
    console.error("[security] could not count", event, error);
  }
}

export async function getSecurityStats(): Promise<SecurityStats> {
  const counted = redis ? await redis.hgetall<Partial<SecurityStats>>(KEY) : null;
  return {
    layers: config.layers.length,
    botsStopped: counted?.botsStopped ?? 0,
    phoneReveals: counted?.phoneReveals ?? 0,
  };
}
