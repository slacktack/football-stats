"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRightIcon } from "../icons";

type Player = { destroy(): void };
type Youtube = {
  Player: new (
    element: HTMLElement,
    options: {
      events: { onReady(): void; onError(event: { data: number }): void };
    },
  ) => Player;
};
type PlayerWindow = Window & { YT?: Youtube; onYouTubeIframeAPIReady?: () => void };
let loading: Promise<Youtube> | undefined;

function playerApi(): Promise<Youtube> {
  const w = window as PlayerWindow;
  if (w.YT?.Player) return Promise.resolve(w.YT);
  if (loading) return loading;
  loading = new Promise<Youtube>((resolve, reject) => {
    const previous = w.onYouTubeIframeAPIReady;
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    const fail = () => {
      clearTimeout(timeout);
      w.onYouTubeIframeAPIReady = previous;
      script.remove();
      loading = undefined;
      reject(new Error("YouTube unavailable"));
    };
    const timeout = window.setTimeout(fail, 12000);
    w.onYouTubeIframeAPIReady = () => {
      clearTimeout(timeout);
      w.onYouTubeIframeAPIReady = previous;
      if (w.YT?.Player) resolve(w.YT);
      else fail();
      previous?.();
    };
    script.onerror = fail;
    document.head.appendChild(script);
  });
  return loading;
}

function Clip({
  videoId,
  title,
  onError,
}: {
  videoId: string;
  title: string;
  onError: (code: number) => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = host.current!;
    let disposed = false;
    let player: Player | undefined;
    const iframe = document.createElement("iframe");
    const params = new URLSearchParams({
      autoplay: "1",
      playsinline: "1",
      rel: "0",
      enablejsapi: "1",
      origin: location.origin,
    });
    iframe.title = title;
    iframe.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen; web-share";
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    iframe.src = "https://www.youtube-nocookie.com/embed/" + videoId + "?" + params;
    node.appendChild(iframe);
    const timer = window.setTimeout(() => onError(-1), 18000);
    playerApi()
      .then((api) => {
        if (disposed) return;
        player = new api.Player(iframe, {
          events: {
            onReady() {
              clearTimeout(timer);
            },
            onError(event) {
              if (!disposed) onError(event.data);
            },
          },
        });
      })
      .catch(() => {
        if (!disposed) onError(-1);
      });
    return () => {
      disposed = true;
      clearTimeout(timer);
      player?.destroy();
      node.replaceChildren();
    };
  }, [videoId, title, onError]);
  return <div ref={host} />;
}

export function HighlightsPlayer({
  videoId,
  title,
  thumbnail,
  url,
  search,
}: {
  videoId: string | null;
  title: string;
  thumbnail?: string;
  url?: string;
  search: string;
}) {
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(0);
  const [failedImage, setFailedImage] = useState(false);
  const direct = videoId
    ? "https://www.youtube.com/watch?v=" + videoId
    : url && /^https:\/\//i.test(url)
      ? url
      : undefined;
  const find =
    "https://www.youtube.com/results?search_query=" +
    encodeURIComponent(search + " official highlights");
  const missing = error === 100 || error === 2;
  return (
    <section id="highlights" className="card highlights" aria-label="Match highlights">
      <header>
        <h2>Match highlights</h2>
        {direct && !missing && (
          <a href={direct} target="_blank" rel="noopener">
            {videoId ? "Watch on YouTube" : "Open video"}
            <ArrowUpRightIcon size={16} />
          </a>
        )}
      </header>
      {videoId && !error && (
        <div className="video-frame">
          {playing ? (
            <Clip videoId={videoId} title={title} onError={setError} />
          ) : (
            <button
              type="button"
              className="poster"
              onClick={() => setPlaying(true)}
              aria-label={"Play highlights: " + title}
            >
              {!failedImage && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={thumbnail || "https://i.ytimg.com/vi/" + videoId + "/hqdefault.jpg"}
                  alt=""
                  loading="lazy"
                  onError={() => setFailedImage(true)}
                />
              )}
              <svg viewBox="0 0 60 60" width="60" height="60" aria-hidden="true">
                <circle cx="30" cy="30" r="29" fill="white" />
                <path fill="#12141a" d="M24 18v24l19-12Z" />
              </svg>
            </button>
          )}
        </div>
      )}
      {!!error && (
        <p role="status">
          {missing
            ? "This video is no longer available."
            : error === 101 || error === 150
              ? "The publisher only allows playback on YouTube."
              : "The player couldn’t load. Try opening this match on YouTube."}
        </p>
      )}
      {(!videoId || !!error) && (
        <a href={find} target="_blank" rel="noopener">
          Find highlights on YouTube <ArrowUpRightIcon size={16} />
        </a>
      )}
    </section>
  );
}
