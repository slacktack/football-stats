"use client";

import Link from "next/link";
import { memo, useEffect, useState } from "react";
import { COMPETITIONS, type Game } from "@/lib/matchday";
import type { StatEntry, TableRow } from "@/lib/types";
import { isLive, scorePair } from "@/lib/format";
import { leagueLogo, teamCrest } from "@/lib/assets";
import { PlayerPhoto } from "./player-photo";
import { SafeImage } from "./safe-image";
import { ChevronDownIcon, ChevronRightIcon, ChartIcon, TrophyIcon } from "./icons";

type Row = Pick<TableRow, "id" | "name" | "idx" | "played" | "goalConDiff" | "pts">;

type Leader = { label: string; players: Pick<StatEntry, "id" | "name" | "teamName" | "value">[] };
type LeagueSnapshot = { rows: Row[]; leaders: Leader[] };
const empty: LeagueSnapshot = { rows: [], leaders: [] };

function Leaders({ groups, league }: { groups: Leader[]; league: number }) {
  const [selected, setSelected] = useState("Goals");
  const current = groups.find((g) => g.label === selected) ?? groups[0];
  return (
    <section>
      <div className="section-title">
        <h2>Season leaders</h2>
      </div>
      <div className="leaders">
        <div className="pills">
          {groups.map((g) => (
            <button key={g.label} aria-pressed={current === g} onClick={() => setSelected(g.label)}>
              {g.label}
            </button>
          ))}
        </div>
        {current.players.map((player) => (
          <Link className="leader" key={player.id} href={"/player/" + player.id} prefetch={false}>
            <PlayerPhoto playerId={player.id} alt="" width={38} height={38} />
            <div>
              <strong>{player.name}</strong>
              <small>{player.teamName}</small>
            </div>
            <b>{player.value}</b>
          </Link>
        ))}
        <Link href={`/league/${league}?tab=stats`} className="full-table" prefetch={false}>
          All player stats <ChevronRightIcon size={15} />
        </Link>
      </div>
    </section>
  );
}

function Standings() {
  const [id, setId] = useState(47);
  const [tables, setTables] = useState<Record<number, LeagueSnapshot>>({});
  const rows = tables[id]?.rows;
  const leaders = tables[id]?.leaders;
  useEffect(() => {
    if (rows) return;
    const controller = new AbortController();
    fetch("/api/standings?league=" + id, { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : empty))
      .then((data) => setTables((prev) => ({ ...prev, [id]: data })))
      .catch(() => {
        if (!controller.signal.aborted) setTables((prev) => ({ ...prev, [id]: empty }));
      });
    return () => controller.abort();
  }, [id, rows]);
  return (
    <div className="standings">
      <section>
        <div className="section-title">
          <TrophyIcon size={20} />
          <h2>Standings</h2>
        </div>
        <div className="table-box">
          <label className="league-select">
            <SafeImage
              key={id}
              src={leagueLogo(id)}
              className="league-logo"
              label=""
              alt=""
              width={23}
              height={23}
            />
            <select
              value={id}
              aria-label="Standings competition"
              onChange={(e) => setId(Number(e.target.value))}
            >
              {COMPETITIONS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <ChevronDownIcon size={16} />
          </label>
          <div className="positions heading">
            <span>#</span>
            <span>Team</span>
            <span>P</span>
            <span>GD</span>
            <span>Pts</span>
          </div>
          {!rows ? (
            <div className="table-loading" aria-label="Loading standings" />
          ) : rows.length ? (
            rows.map((r) => (
              <Link className="positions" key={r.id} href={"/team/" + r.id} prefetch={false}>
                <span>{r.idx}</span>
                <span>
                  <SafeImage src={teamCrest(r.id)} label={r.name} alt="" width={21} height={21} />
                  <b>{r.name}</b>
                </span>
                <span>{r.played}</span>
                <span>
                  {Number(r.goalConDiff) > 0 ? "+" : ""}
                  {r.goalConDiff}
                </span>
                <strong>{r.pts}</strong>
              </Link>
            ))
          ) : (
            <p>Standings unavailable</p>
          )}
          <Link href={`/league/${id}?tab=table`} className="full-table" prefetch={false}>
            Full table <ChevronRightIcon size={15} />
          </Link>
        </div>
      </section>
      {!!leaders?.length && <Leaders groups={leaders} league={id} />}
    </div>
  );
}

export const MatchSide = memo(function MatchSide({ games }: { games: Game[] }) {
  const played = games
    .filter((g) => !g.status.cancelled && (isLive(g.status) || g.status.finished))
    .map((game) => ({
      game,
      goals: scorePair(game)
        .map(Number)
        .reduce((a, b) => a + b),
    }))
    .filter((row) => Number.isFinite(row.goals))
    .sort((a, b) => b.goals - a.goals);
  const goals = played.reduce((a, b) => a + b.goals, 0);
  return (
    <aside className="match-side" id="match-insights">
      <Standings />
      {!!played.length && (
        <section>
          <div className="section-title">
            <ChartIcon size={20} />
            <h2>Matchday stats</h2>
          </div>
          <div className="daily">
            <div className="totals">
              <div>
                <strong>{goals}</strong>Goals
              </div>
              <div>
                <strong>{(goals / played.length).toFixed(2)}</strong>Per match
              </div>
              <div>
                <strong>{played.length}</strong>Played
              </div>
            </div>
            {!!goals && <h3>Most goals</h3>}
            {played.slice(0, 3).map(
              ({ game: g, goals: n }) =>
                n > 0 && (
                  <Link key={g.id} href={"/match/" + g.id} prefetch={false}>
                    <span>
                      <SafeImage
                        src={teamCrest(g.home.id)}
                        alt=""
                        label={g.home.name}
                        width={19}
                        height={19}
                      />
                      {g.home.name}
                    </span>
                    <span>
                      <SafeImage
                        src={teamCrest(g.away.id)}
                        alt=""
                        label={g.away.name}
                        width={19}
                        height={19}
                      />
                      {g.away.name}
                    </span>
                    <b>{scorePair(g).join(" – ")}</b>
                    <ChevronRightIcon size={16} />
                  </Link>
                ),
            )}
          </div>
        </section>
      )}
    </aside>
  );
});
