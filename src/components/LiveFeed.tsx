"use client";

import { useEffect, useState } from "react";
import type { LiveFeeds } from "@/app/api/live/route";

const REFRESH_MS = 60_000;

// One request feeds every project on the page.
let pending: Promise<LiveFeeds | null> | null = null;
let fetchedAt = 0;
function loadFeeds() {
  if (!pending || Date.now() - fetchedAt > REFRESH_MS / 2) {
    fetchedAt = Date.now();
    pending = fetch("/api/live", { cache: "no-store" })
      .then((r) => (r.ok ? (r.json() as Promise<LiveFeeds>) : null))
      .catch(() => null);
  }
  return pending;
}

/** A small "● live" next to a project, plus its numbers once they're switched on. */
export function LiveFeed({ id }: { id: keyof LiveFeeds }) {
  const [feeds, setFeeds] = useState<LiveFeeds | null>(null);

  useEffect(() => {
    let alive = true;
    const load = () => loadFeeds().then((d) => alive && d && setFeeds(d));
    load();
    const poll = setInterval(load, REFRESH_MS);
    return () => {
      alive = false;
      clearInterval(poll);
    };
  }, []);

  const feed = feeds?.[id];
  // Too slow to answer and no numbers: say nothing rather than guess.
  if (!feed || (feed.up === null && !feed.stats.length)) return null;

  return (
    <span className="inline-flex flex-wrap items-center gap-x-1.5 font-mono text-xs text-muted" aria-live="polite">
      {feed.up !== null && (
        <>
          <span
            className={`h-1.5 w-1.5 rounded-full ${feed.up ? "pulse-dot bg-emerald-500" : "bg-red-500"}`}
            aria-hidden
          />
          {feed.up ? "live" : "down"}
        </>
      )}
      {feed.stats.map((s) => (
        <span key={s.label}>
          · {s.value} {s.label}
        </span>
      ))}
    </span>
  );
}
