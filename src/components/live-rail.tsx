"use client";

import Link from "next/link";
import { memo, useEffect, useRef, useState } from "react";
import { isLive, scorePair, statusLabel } from "@/lib/format";
import { leagueLogo, teamCrest } from "@/lib/assets";
import type { Game } from "@/lib/matchday";
import type { TeamRef } from "@/lib/types";
import { ScoreDisplay } from "./score-display";
import { Floodlights } from "./floodlights";
import { SafeImage } from "./safe-image";
import { ChevronLeftIcon, ChevronRightIcon } from "./icons";
import { LocalTime } from "./local-time";
import { MatchStar } from "./favorites";

function Side({ team }: { team: TeamRef }) {
  return (
    <span className="featured-side">
      <SafeImage src={teamCrest(team.id)} width={56} height={56} label={team.name} alt="" />
      <strong title={team.name}>{team.shortName || team.name}</strong>
    </span>
  );
}

function FeaturedCard({ game: g, pinned }: { game: Game; pinned: boolean }) {
  const live = isLive(g.status);
  const played = g.status.started || g.status.finished;
  return (
    <article className="featured-card" data-live={live}>
      <Floodlights />
      <Link href={"/match/" + g.id} prefetch={false}>
        <span className="featured-league">
          <SafeImage
            src={leagueLogo(g.leagueId)}
            className="league-logo"
            alt=""
            label={g.competition}
            width={19}
            height={19}
          />
          <span>{g.competition}</span>
        </span>
        <span className="featured-board">
          <Side team={g.home} />
          <span className="featured-result">
            <strong>
              {g.status.cancelled ? (
                "–"
              ) : played ? (
                <ScoreDisplay score={scorePair(g)} />
              ) : (
                <LocalTime value={g.status.utcTime} />
              )}
            </strong>
            <small className={live ? "in-play" : ""}>
              {live && <i />}
              {played || g.status.cancelled ? statusLabel(g.status) : "Kick-off"}
            </small>
          </span>
          <Side team={g.away} />
        </span>
      </Link>
      <MatchStar id={g.id} name={g.home.name + " vs " + g.away.name} pinned={pinned} />
    </article>
  );
}

export const Featured = memo(function Featured({ games: all, pins }: { games: Game[]; pins: string[] }) {
  const games = all.slice(0, 12);
  const track = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const update = () => {
      const start = el.scrollLeft <= 1;
      const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2;
      setEdges((prev) => (prev.start === start && prev.end === end ? prev : { start, end }));
    };
    const observer = new ResizeObserver(update);
    observer.observe(el);
    el.addEventListener("scroll", update);
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", update);
    };
  }, [games.length]);
  function move(direction: number) {
    const el = track.current;
    if (!el || el.children.length < 2) return;
    const step =
      (el.children[1] as HTMLElement)?.offsetLeft - (el.children[0] as HTMLElement)?.offsetLeft;
    el.scrollBy({
      left: direction * step,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  }
  return (
    <section className="featured" aria-label="Featured matches">
      <div className="section-title">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
          <path d="M13 1 2 14h8l-1 9 13-14h-8l2-8z" />
        </svg>
        <h2>Featured matches</h2>
        {games.length > 1 && !(edges.start && edges.end) && (
          <div className="carousel-controls">
            <button onClick={() => move(-1)} disabled={edges.start} aria-label="Previous featured match">
              <ChevronLeftIcon size={17} />
            </button>
            <button onClick={() => move(1)} disabled={edges.end} aria-label="Next featured match">
              <ChevronRightIcon size={17} />
            </button>
          </div>
        )}
      </div>
      <div className="carousel" ref={track}>
        {games.map((g) => (
          <FeaturedCard key={g.id} game={g} pinned={pins.includes(String(g.id))} />
        ))}
      </div>
    </section>
  );
});
