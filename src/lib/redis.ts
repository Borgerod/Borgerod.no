import { Redis } from "@upstash/redis";

/*
  Upstash Redis (Vercel Marketplace). The integration sets KV_REST_API_URL and KV_REST_API_TOKEN.
  Returns null when they are missing, so the site still works without the database.
*/
const url = process.env.KV_REST_API_URL;
const token = process.env.KV_REST_API_TOKEN;

/* one database is shared by production, preview and local dev: keys start with this to keep their data apart */
export const environment = process.env.VERCEL_ENV ?? "development";

export const redis = url && token ? new Redis({ url, token }) : null;
