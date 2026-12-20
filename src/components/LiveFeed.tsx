"use client";

import { useEffect, useState } from "react";
import type { LiveFeeds } from "@/app/api/live/route";

const REFRESH_MS = 60_000;

// One request feeds every card on the page.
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

function ago(iso: string, now: number) {
  const s = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000));
  return s < 60 ? `${s}s ago` : `${Math.round(s / 60)}m ago`;
}

export function LiveFeed({ id }: { id: keyof LiveFeeds }) {
  const [feeds, setFeeds] = useState<LiveFeeds | null>(null);
  const [now, setNow] = useState(0); // set after mount: no clock reads while rendering

  useEffect(() => {
    let alive = true;
    const load = () =>
      loadFeeds().then((d) => {
        if (!alive || !d) return;
        setFeeds(d);
        setNow(Date.now());
      });
    load();
    const poll = setInterval(load, REFRESH_MS);
    const tick = setInterval(() => setNow(Date.now()), 5_000);
    return () => {
      alive = false;
      clearInterval(poll);
      clearInterval(tick);
    };
  }, []);

  const feed = feeds?.[id];
  const status = (
    <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest">
      <span
        className={`h-1.5 w-1.5 shrink-0 rounded-full ${
          !feed ? "bg-muted" : feed.up ? "pulse-dot bg-emerald-500" : "bg-red-500"
        }`}
        aria-hidden
      />
      <span className="text-accent">{!feed ? "Checking" : feed.up ? "Live" : "Having trouble"}</span>
      {feed && now > 0 && <span className="text-muted">· checked {ago(feed.checkedAt, now)}</span>}
    </p>
  );

  // No numbers switched on for this project: just the status line.
  if (!feed?.stats.length) return <div className="mt-5" aria-live="polite">{status}</div>;

  return (
    <div className="mt-6 max-w-2xl rounded border border-line bg-card px-4 py-3" aria-live="polite">
      {status}
      <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-3">
        {feed.stats.map((s) => (
          <div key={s.label}>
            <dt className="font-mono text-[10px] uppercase tracking-widest text-muted">{s.label}</dt>
            <dd className="font-serif text-2xl">{s.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
