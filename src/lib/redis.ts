import { Redis } from "@upstash/redis";

/*
  Upstash Redis (Vercel Marketplace). The integration sets KV_REST_API_URL and KV_REST_API_TOKEN.
  Returns null when they are missing, so the site still works without the database.
*/
const url = process.env.KV_REST_API_URL;
const token = process.env.KV_REST_API_TOKEN;

export const redis = url && token ? new Redis({ url, token }) : null;
