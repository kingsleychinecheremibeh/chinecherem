"use client";

import { useEffect, useRef, useState } from "react";

type Track = {
  isPlaying: boolean;
  title?: string;
  artist?: string;
  album?: string;
  url?: string;
  cover?: string;
};

const NOTE = (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M9 18V5l11-2v13" />
    <circle cx="6" cy="18" r="3" />
    <circle cx="17" cy="16" r="3" />
  </svg>
);

/** Equaliser bars, shown while a song is playing right now. */
function Bars({ big = false }: { big?: boolean }) {
  const heights = big ? [8, 16, 12, 20, 8] : [5, 10, 7, 12, 5];
  return (
    <span className={`inline-flex items-end ${big ? "h-5 gap-1" : "h-3 gap-0.5"}`} aria-hidden>
      {heights.map((h, i) => (
        <span
          key={i}
          className={`eq-bar block rounded-full bg-accent ${big ? "w-1" : "w-0.5"}`}
          style={{ height: h, animationDelay: `${i * 110}ms` }}
        />
      ))}
    </span>
  );
}

function platforms(t: Track) {
  const q = encodeURIComponent(`${t.title} ${t.artist}`);
  return [
    { name: "YouTube Music", href: `https://music.youtube.com/search?q=${q}` },
    { name: "Spotify", href: t.url ?? `https://open.spotify.com/search/${q}` },
    { name: "Apple Music", href: `https://music.apple.com/search?term=${q}` },
  ];
}

export function NowPlaying() {
  const [track, setTrack] = useState<Track | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    let alive = true;
    const load = () =>
      fetch("/api/now-playing", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => alive && d && setTrack(d))
        .catch(() => {});
    load();
    const id = setInterval(load, 20_000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);

  // Spotify not set up yet: show nothing.
  if (!track) return null;
  if (!track.title) {
    return (
      <p className="flex items-center gap-2 text-xs text-muted">
        {NOTE} Nothing playing right now
      </p>
    );
  }

  const status = track.isPlaying ? "Listening now" : "Last listened to";

  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        aria-haspopup="dialog"
        aria-label={`${status}: ${track.title} by ${track.artist}`}
        className="flex min-w-0 max-w-full items-center gap-2.5 text-left text-xs text-muted transition-colors hover:text-foreground"
      >
        <span className="shrink-0 text-accent">{track.isPlaying ? <Bars /> : NOTE}</span>
        <span className="truncate">
          <span className="font-semibold text-foreground">{track.title}</span>
          <span> · {track.artist}</span>
        </span>
      </button>

      <dialog
        ref={dialog}
        aria-label={`${status}: ${track.title} by ${track.artist}`}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        className="now-playing m-auto w-[min(22rem,calc(100vw-2rem))] rounded-xl border border-line bg-card p-0 text-foreground shadow-2xl"
      >
        <div className="relative p-5">
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            aria-label="Close"
            className="absolute right-3 top-3 z-10 grid h-8 w-8 place-items-center rounded-full border border-line bg-card/90 text-lg leading-none text-muted transition-colors hover:text-foreground"
          >
            ×
          </button>

          {track.cover && (
            // eslint-disable-next-line @next/next/no-img-element -- remote album art, fixed size
            <img
              src={track.cover}
              alt={`${track.album ?? track.title} cover`}
              width={320}
              height={320}
              className="aspect-square w-full rounded-lg border border-line object-cover"
            />
          )}

          <div className="mt-5 flex items-center justify-between gap-4">
            <p className="text-sm text-muted">{status}</p>
            {track.isPlaying && <Bars big />}
          </div>
          <h2 className="mt-2 text-2xl font-semibold leading-tight">{track.title}</h2>
          <p className="mt-1 text-muted">{track.artist}</p>
          {track.album && <p className="mt-3 text-sm text-muted/80">{track.album}</p>}
          <p className="mt-5 inline-flex rounded-full border border-line px-3 py-1 text-xs text-muted">Spotify</p>

          <div className="mt-6 grid grid-cols-3 gap-2">
            {platforms(track).map((p) => (
              <a
                key={p.name}
                href={p.href}
                target="_blank"
                rel="noreferrer"
                aria-label={`Play ${track.title} on ${p.name}`}
                className="flex h-10 items-center justify-center whitespace-nowrap rounded-lg border border-line px-1 text-center text-[11px] text-muted transition-colors hover:bg-background hover:text-foreground"
              >
                {p.name}
              </a>
            ))}
          </div>
        </div>
      </dialog>
    </>
  );
}
