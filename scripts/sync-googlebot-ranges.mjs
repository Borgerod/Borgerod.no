// Keeps Google's crawlers out of the region block in the Vercel Firewall.
// Google publishes the IP ranges its crawlers use. This script fetches that list and writes it
// into the "Region allow list" rule as: deny when the country is not allowed AND the IP is not Google's.
// A bot that only calls itself Googlebot is still blocked, because its IP is not on Google's list.
// The change is staged as a draft. Run `npx vercel firewall publish` to make it live.
// Docs: https://developers.google.com/crawling/docs/crawlers-fetchers/verify-google-requests
//       https://vercel.com/docs/vercel-firewall/vercel-waf/trusted-ip-access#create-a-project-custom-rule-manually
import { execSync } from "node:child_process";

const GOOGLE_RANGES_URL =
  "https://developers.google.com/static/crawling/ipranges/common-crawlers.json";
const RULE_NAME = "Region allow list";
const CONDITION_TYPE = "ip_address";

/* "66.249.64.0/27" or "2001:4860:4801:10::/64" => { bits, value, length } */
function parseRange(cidr) {
  const [address, length] = cidr.split("/");
  if (!address.includes(":")) {
    const value = address.split(".").reduce((sum, part) => (sum << 8n) | BigInt(part), 0n);
    return { bits: 32, value, length: Number(length) };
  }
  const [head, tail = ""] = address.split("::");
  const start = head ? head.split(":") : [];
  const end = tail ? tail.split(":") : [];
  const groups = [...start, ...Array(8 - start.length - end.length).fill("0"), ...end];
  const value = groups.reduce((sum, group) => (sum << 16n) | BigInt(`0x${group}`), 0n);
  return { bits: 128, value, length: Number(length) };
}

function formatRange({ bits, value, length }) {
  if (bits === 32) {
    const parts = [24n, 16n, 8n, 0n].map((shift) => (value >> shift) & 255n);
    return `${parts.join(".")}/${length}`;
  }
  const groups = Array.from({ length: 8 }, (_, i) =>
    ((value >> BigInt(112 - i * 16)) & 0xffffn).toString(16),
  );
  while (groups.at(-1) === "0") groups.pop();
  return `${groups.join(":")}${groups.length < 8 ? "::" : ""}/${length}`;
}

/* merges neighbouring ranges into bigger ones: same addresses, shorter list for the firewall to check */
function collapse(ranges) {
  const sorted = ranges.toSorted((a, b) =>
    a.value === b.value ? a.length - b.length : a.value < b.value ? -1 : 1,
  );
  const merged = [];
  for (const range of sorted) {
    const last = merged.at(-1);
    const shift = last && BigInt(last.bits - last.length);
    if (last && range.value >> shift === last.value >> shift) continue; // already inside the last one
    merged.push(range);
    while (merged.length > 1) {
      const [left, right] = merged.slice(-2);
      const half = BigInt(left.bits - left.length);
      const isPair =
        left.length === right.length &&
        ((left.value >> half) & 1n) === 0n &&
        (left.value >> half) + 1n === right.value >> half;
      if (!isPair) break;
      merged.splice(-2, 2, { ...left, length: left.length - 1 });
    }
  }
  return merged;
}

/* npx needs a shell on Windows, so every argument is quoted by hand */
function vercel(...args) {
  const quoted = args.map((arg) => `"${arg.replaceAll('"', '\\"')}"`);
  return execSync(["npx", "vercel", ...quoted].join(" "), {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "inherit"],
  });
}

const response = await fetch(GOOGLE_RANGES_URL);
if (!response.ok) throw new Error(`Google's range list answered ${response.status}`);
const { creationTime, prefixes } = await response.json();
const published = prefixes.map((prefix) => prefix.ipv4Prefix ?? prefix.ipv6Prefix);
if (!published.length || published.includes(undefined)) {
  throw new Error("Google's range list is empty or has an unknown format. Nothing was changed.");
}

const ranges = [4, 6].flatMap((version) =>
  collapse(
    published.filter((cidr) => cidr.includes(":") === (version === 6)).map(parseRange),
  ).map(formatRange),
);

const rule = JSON.parse(vercel("firewall", "rules", "inspect", RULE_NAME, "--json"));
const [group, ...otherGroups] = rule.conditionGroup;
if (otherGroups.length) {
  throw new Error(`"${RULE_NAME}" has more than one condition group. Nothing was changed.`);
}
const current = group.conditions.find((condition) => condition.type === CONDITION_TYPE);
if (JSON.stringify(current?.value) === JSON.stringify(ranges)) {
  console.log(`Google ranges are up to date (${ranges.length} ranges, list from ${creationTime}).`);
  process.exit(0);
}

const conditions = [
  ...group.conditions.filter((condition) => condition.type !== CONDITION_TYPE),
  { type: CONDITION_TYPE, op: "ninc", value: ranges },
];
const data = { ...rule, conditionGroup: [{ conditions }] };
vercel("firewall", "rules", "update", rule.id, "--data", JSON.stringify(data), "--yes");
console.log(
  `Staged ${ranges.length} Google ranges (${published.length} published, list from ${creationTime}).`,
  "Publish with: npx vercel firewall publish",
);
