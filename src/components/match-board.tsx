"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { filters, matchesFilter, matchday, normalize, type Filter, type Game } from "@/lib/matchday";
import type { LeagueWithMatches } from "@/lib/types";
import { DateStrip, type Days } from "./date-strip";
import { Follow, useFavorites } from "./favorites";
import { teamCrest } from "@/lib/assets";
import { SafeImage } from "./safe-image";
import { Featured } from "./live-rail";
import { LiveRefresher } from "./live-refresher";
import { LeagueMatchGroup } from "./match-row";
import { MatchSide } from "./match-side";
import { useDayIndex } from "./search-dialog";
import { openSearch } from "./rail-ui";
import { ClockIcon, SearchIcon, StarIcon, CloseIcon, TrophyIcon } from "./icons";

const labels = {
  all: "All",
  live: "Live",
  upcoming: "Upcoming",
  finished: "Finished",
  favorites: "Favorites",
};
const batch = 48;

export function MatchBoard({
  groups,
  days,
  today,
  selected,
  unavailable,
  tag,
}: {
  groups: LeagueWithMatches[];
  tag?: string;
  days: Days;
  today: string;
  selected: string;
  unavailable: boolean;
}) {
  const [update, setUpdate] = useState<{ base?: string; tag: string; groups: LeagueWithMatches[] }>();
  const current = update && update.base === tag ? update : { groups, tag };
  const version = current.tag;
  const refresh = useCallback(
    async (signal: AbortSignal) => {
      const response = await fetch("/api/scores?date=" + selected, {
        signal,
        cache: "no-store",
        headers: version ? { "If-None-Match": version } : {},
      });
      if (response.status === 304) return;
      if (!response.ok) throw new Error("Refresh failed");
      const next = await response.json();
      if (!Array.isArray(next)) throw new Error("Missing scores");
      if (!signal.aborted)
        setUpdate({ base: tag, groups: next, tag: response.headers.get("etag") ?? "" });
    },
    [selected, tag, version],
  );
  const saved = useFavorites();
  const games = useMemo(() => matchday(current.groups, saved), [current.groups, saved]);
  useDayIndex(games);
  const router = useRouter();
  const params = useSearchParams();
  const filter = filters.find((f) => f === params.get("filter")) ?? "all";
  const [query, setQuery] = useState("");
  const [byTime, setByTime] = useState(false);
  const [limit, setLimit] = useState(batch);
  const q = normalize(query);
  const results = q ? games.filter((g) => g.search.includes(q)) : games;
  const featured = useMemo(() => games.filter((g) => matchesFilter(g, filter)), [games, filter]);
  const matched = q ? results.filter((g) => matchesFilter(g, filter)) : featured;
  const visible = byTime
    ? [...matched].sort((a, b) => a.status.utcTime.localeCompare(b.status.utcTime))
    : matched;
  const grouped = new Map<string, Game[]>();
  for (const g of visible.slice(0, limit)) {
    const key = byTime ? "time" : g.leagueId + "-" + g.competition;
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key)!.push(g);
  }
  function change(value: Filter) {
    const next = new URLSearchParams(params.toString());
    if (value === "all") next.delete("filter");
    else next.set("filter", value);
    window.history.pushState(null, "", next.size ? "/?" + next : "/");
    setLimit(batch);
  }
  return (
    <div className="shell matchday">
      <h1 className="sr-only">Football scores and fixtures</h1>
      {featured.length > 0 && <Featured key={filter} games={featured} pins={saved.matches} />}
      <div className="board-grid">
        <section className="match-list" aria-label="Match list">
          <div className="section-title">
            <h2>{filter === "favorites" ? "Favorites" : "Matches"}</h2>
            <span className="match-count" aria-live="polite">
              {matched.length}
            </span>
            {selected !== today && (
              <Link href="/" className="back-today">
                Today
              </Link>
            )}
            <a className="jump-table" href="#match-insights">
              Standings ↓
            </a>
            <LiveRefresher
              onRefresh={refresh}
              active={
                !unavailable && (selected === today || games.some((g) => matchesFilter(g, "live")))
              }
            />
          </div>
          {filter === "favorites" && (
            <div className="saved-strip">
              <button onClick={() => openSearch()}>+ Add team</button>
              {saved.teams.map((team) => (
                <div key={team.id}>
                  <Link href={"/team/" + team.id} prefetch={false}>
                    <SafeImage
                      src={teamCrest(team.id)}
                      alt=""
                      label={team.name}
                      width={21}
                      height={21}
                    />
                    {team.name}
                  </Link>
                  <Follow team={team} />
                </div>
              ))}
            </div>
          )}
          <DateStrip days={days} filter={filter} />
          <div className="filters">
            <div className="pills">
              {filters.map((f) => (
                <button
                  key={f}
                  title={labels[f]}
                  aria-label={labels[f]}
                  aria-pressed={filter === f}
                  onClick={() => change(f)}
                >
                  {f === "live" && <i />}
                  {f === "favorites" ? <StarIcon size={16} /> : labels[f]}
                  {f === "live" && <small>{results.filter((g) => matchesFilter(g, f)).length}</small>}
                </button>
              ))}
            </div>
            <div className="filter-search">
              <SearchIcon size={16} />
              <input
                value={query}
                type="text"
                placeholder="Filter teams or leagues"
                aria-label="Filter teams or leagues"
                onKeyDown={(e) => {
                  if (e.key === "Escape") setQuery("");
                }}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setLimit(batch);
                }}
              />
              {query && (
                <button type="button" onClick={() => setQuery("")} aria-label="Clear filter">
                  <CloseIcon size={16} />
                </button>
              )}
            </div>
            <button
              className="order"
              onClick={() => setByTime(!byTime)}
              aria-label={byTime ? "Group by competition" : "Sort by kick-off time"}
              title={byTime ? "Group by competition" : "Sort by kick-off time"}
            >
              {byTime ? <TrophyIcon size={18} /> : <ClockIcon size={18} />}
            </button>
          </div>
          {query.trim() && (
            <button className="search-offer" onClick={() => openSearch(query.trim())}>
              Search all teams for “{query.trim()}” ↗
            </button>
          )}
          {[...grouped].map(([key, list]) => (
            <LeagueMatchGroup
              key={key + filter + Boolean(q)}
              games={list}
              pins={saved.matches}
              byTime={byTime}
            />
          ))}
          {!matched.length && (
            <div className="no-games">
              <h3>
                {unavailable
                  ? "Scores are temporarily unavailable"
                  : query
                    ? "No matching fixtures"
                    : filter === "favorites"
                      ? "No favorite matches on this date"
                      : filter === "live"
                        ? "No live matches right now"
                        : "No matches for this selection"}
              </h3>
              {unavailable ? (
                <button onClick={() => router.refresh()}>Try again</button>
              ) : filter === "favorites" && !query ? (
                <button onClick={() => openSearch()}>Find teams to follow</button>
              ) : filter !== "all" || query ? (
                <button
                  onClick={() => {
                    change("all");
                    setQuery("");
                  }}
                >
                  Show all matches
                </button>
              ) : (
                <p>Choose another date above.</p>
              )}
            </div>
          )}
          {visible.length > limit && (
            <button className="load-games" onClick={() => setLimit(limit + batch)}>
              Show more matches · {visible.length - limit} left
            </button>
          )}
        </section>
        <MatchSide games={games} />
      </div>
    </div>
  );
}
