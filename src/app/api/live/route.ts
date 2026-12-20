import { NextResponse, connection } from "next/server";

// Live feeds from client projects.
//
// Always: whether the site is up. Numbers only for a project switched on
// (the client has agreed to them being public):
//   LIVE_WIVANTA=on, LIVE_TECBRIDGE=on
// Visitors and page views come from Cloudflare, which both sites sit behind:
//   CLOUDFLARE_ANALYTICS_TOKEN  read-only token with "Analytics: Read" on both zones
//   CLOUDFLARE_ZONE_WIVANTA, CLOUDFLARE_ZONE_TECBRIDGE  zone IDs (Cloudflare → site → Overview)
// Wivanta's totals come from its own public endpoint, once that's deployed
// and PUBLIC_STATS_ENABLED=true there.

export type LiveStat = { label: string; value: string };
/** up: null when the site was too slow to answer in time (shown as no status, never as "down"). */
export type LiveFeed = { up: boolean | null; checkedAt: string; stats: LiveStat[] };
export type LiveFeeds = Record<"wivanta" | "tecbridge", LiveFeed>;

const TIMEOUT_MS = 8_000;
const STATUS_TIMEOUT_MS = 15_000; // some client hosts are slow; slow is not down
const NUMBERS_CACHE_MS = 10 * 60_000; // visitor and user counts move slowly

const fmt = (n: number) => n.toLocaleString("en-US");
const on = (name: string) => process.env[name] === "on";

async function isUp(url: string): Promise<boolean | null> {
  try {
    const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(STATUS_TIMEOUT_MS) });
    return res.ok;
  } catch (error) {
    return error instanceof DOMException && error.name === "TimeoutError" ? null : false;
  }
}

// Kept per server instance so Cloudflare and Wivanta are asked at most every 10 minutes.
const memo = new Map<string, { at: number; value: LiveStat[] }>();
async function cached(key: string, load: () => Promise<LiveStat[]>) {
  const hit = memo.get(key);
  if (hit && Date.now() - hit.at < NUMBERS_CACHE_MS) return hit.value;
  const value = await load().catch(() => [] as LiveStat[]);
  if (value.length) memo.set(key, { at: Date.now(), value });
  return value.length ? value : (hit?.value ?? []);
}

const VISITORS_QUERY = `
query ($zone: String!, $since: Date!, $until: Date!) {
  viewer {
    zones(filter: { zoneTag: $zone }) {
      httpRequests1dGroups(limit: 31, filter: { date_geq: $since, date_leq: $until }) {
        sum { pageViews }
        uniq { uniques }
      }
    }
  }
}`;

type CfDay = { sum: { pageViews: number }; uniq: { uniques: number } };

async function visitors(zone: string | undefined): Promise<LiveStat[]> {
  const token = process.env.CLOUDFLARE_ANALYTICS_TOKEN;
  if (!token || !zone) return [];
  const day = (offset: number) => new Date(Date.now() - offset * 86_400_000).toISOString().slice(0, 10);
  const res = await fetch("https://api.cloudflare.com/client/v4/graphql", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query: VISITORS_QUERY, variables: { zone, since: day(29), until: day(0) } }),
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) return [];
  const body = (await res.json()) as { data?: { viewer?: { zones?: { httpRequests1dGroups?: CfDay[] }[] } } };
  const days = body.data?.viewer?.zones?.[0]?.httpRequests1dGroups;
  if (!days?.length) return [];
  // Cloudflare counts unique visitors per day; 30 days is the sum of those.
  const uniques = days.reduce((n, d) => n + (d.uniq?.uniques ?? 0), 0);
  const views = days.reduce((n, d) => n + (d.sum?.pageViews ?? 0), 0);
  return [
    { label: "visitors this month", value: fmt(uniques) },
    { label: "page views", value: fmt(views) },
  ];
}

type WivantaStats = { businesses: number; users: number; reports: number };

async function wivantaTotals(): Promise<LiveStat[]> {
  const res = await fetch("https://api.wivanta.africa/api/v1/stats/public", {
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) return []; // 404 until the endpoint is deployed and switched on
  const s = (await res.json()) as Partial<WivantaStats>;
  const out: LiveStat[] = [];
  if (typeof s.businesses === "number") out.push({ label: "businesses", value: fmt(s.businesses) });
  if (typeof s.users === "number") out.push({ label: "users", value: fmt(s.users) });
  if (typeof s.reports === "number") out.push({ label: "reports", value: fmt(s.reports) });
  return out;
}

async function feed(siteUrl: string, numbers: () => Promise<LiveStat[]>[], enabled: boolean): Promise<LiveFeed> {
  const [up, ...groups] = await Promise.all([isUp(siteUrl), ...(enabled ? numbers() : [])]);
  return { up, checkedAt: new Date().toISOString(), stats: groups.flat() };
}

export async function GET() {
  await connection(); // run per request, never at build time
  const [wivanta, tecbridge] = await Promise.all([
    feed(
      "https://wivanta.africa",
      () => [
        cached("wivanta:visitors", () => visitors(process.env.CLOUDFLARE_ZONE_WIVANTA)),
        cached("wivanta:totals", wivantaTotals),
      ],
      on("LIVE_WIVANTA"),
    ),
    feed(
      "https://tecbridgeafrica.com",
      () => [cached("tecbridge:visitors", () => visitors(process.env.CLOUDFLARE_ZONE_TECBRIDGE))],
      on("LIVE_TECBRIDGE"),
    ),
  ]);
  const body: LiveFeeds = { wivanta, tecbridge };
  return NextResponse.json(body, {
    headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120" },
  });
}
