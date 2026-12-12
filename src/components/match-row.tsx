import Link from "next/link";
import { useState } from "react";
import { leagueLogo, teamCrest } from "@/lib/assets";
import { isLive, scorePair, statusLabel } from "@/lib/format";
import { COMPETITIONS, type Game } from "@/lib/matchday";
import type { TeamRef } from "@/lib/types";
import { ChevronDownIcon, ChevronRightIcon } from "./icons";
import { LocalTime } from "./local-time";
import { MatchStar } from "./favorites";
import { SafeImage } from "./safe-image";

function Team({ team, cards }: { team: TeamRef; cards?: number }) {
  return (
    <span className="row-side">
      <span title={team.name}>{team.name}</span>
      {!!cards && <i title={cards + " red card(s)"}>{cards > 1 ? cards : ""}</i>}
      <SafeImage src={teamCrest(team.id)} label={team.name} alt="" width={25} height={25} />
    </span>
  );
}
function MatchRow({ game: g, pinned, byTime }: { game: Game; pinned: boolean; byTime: boolean }) {
  const s = g.status;
  const live = isLive(s);
  const played = s.started || s.finished;
  const [home, away] = scorePair(g);
  const fixture = g.home.name + " vs " + g.away.name;
  return (
    <div className="fixture" data-live={live}>
      <Link href={"/match/" + g.id} prefetch={false}>
        <span className="row-status">
          {byTime && (
            <SafeImage
              className="league-logo"
              src={leagueLogo(g.leagueId)}
              width={19}
              height={19}
              label={g.competition}
              title={g.competition}
              alt=""
            />
          )}
          {live && <i />}
          {played || s.cancelled ? statusLabel(s) : <LocalTime value={s.utcTime} />}
        </span>
        <Team team={g.home} cards={s.numberOfHomeRedCards} />
        <strong>
          {played && !s.cancelled ? (
            <>
              <span>{home}</span> – <span>{away}</span>
            </>
          ) : (
            "vs"
          )}
        </strong>
        <Team team={g.away} cards={s.numberOfAwayRedCards} />
      </Link>
      {s.finished && !s.cancelled ? (
        <Link
          className="highlights-link"
          href={`/match/${g.id}#highlights`}
          prefetch={false}
          title="Find highlights"
          aria-label={`Find highlights for ${fixture}`}
        >
          <svg viewBox="0 0 22 22" width="18" height="18" aria-hidden="true" fill="none">
            <circle cx="11" cy="11" r="9" stroke="currentColor" />
            <path d="M9 6.8v8.4l6-4.2Z" fill="currentColor" />
          </svg>
        </Link>
      ) : (
        <span className="row-tail">
          <ChevronRightIcon size={16} />
        </span>
      )}
      <MatchStar id={g.id} name={fixture} pinned={pinned} />
    </div>
  );
}

export function LeagueMatchGroup({
  games,
  pins,
  byTime,
}: {
  games: Game[];
  pins: string[];
  byTime: boolean;
}) {
  const [closed, setClosed] = useState(false);
  const { leagueId, competition } = games[0];
  const region = COMPETITIONS.find((c) => c.id === leagueId)?.region;
  return (
    <section className="fixture-group">
      <header>
        {byTime ? (
          <b>By kick-off time</b>
        ) : (
          <Link href={"/league/" + leagueId} prefetch={false}>
            <SafeImage
              className="league-logo"
              src={leagueLogo(leagueId)}
              alt=""
              label={competition}
              width={24}
              height={24}
            />
            <b>{competition}</b>
            {region && <span>{region}</span>}
            <ChevronRightIcon size={15} />
          </Link>
        )}
        <button
          aria-label={(closed ? "Expand " : "Collapse ") + competition}
          aria-expanded={!closed}
          onClick={() => setClosed(!closed)}
        >
          {games.length}
          <ChevronDownIcon size={16} />
        </button>
      </header>
      {!closed &&
        games.map((g) => (
          <MatchRow key={g.id} game={g} byTime={byTime} pinned={pins.includes(String(g.id))} />
        ))}
    </section>
  );
}
