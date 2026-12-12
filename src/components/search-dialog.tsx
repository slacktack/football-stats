"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { COMPETITIONS, normalize, POPULAR, teamIndex, type Game } from "@/lib/matchday";
import type { SearchResult, TeamRef } from "@/lib/types";
import { leagueLogo, teamCrest } from "@/lib/assets";
import { SearchIcon, CloseIcon, ChevronRightIcon } from "./icons";
import { SafeImage } from "./safe-image";
import { Follow, useFavorites } from "./favorites";
import { openSearch } from "./rail-ui";

// The match board registers the current day while mounted. Search reads it on
// open, so no second fixture request or large layout-level payload is needed.
let day: Game[] = [];
export function useDayIndex(games: Game[]) {
  useEffect(() => {
    day = games;
    return () => {
      day = [];
    };
  }, [games]);
}

function localResults(term: string, followed: TeamRef[], games: Game[]) {
  const q = normalize(term);
  const teams = new Map<string, TeamRef>();
  const matches: SearchResult[] = [];
  for (const t of [...followed, ...POPULAR]) teams.set(String(t.id), t);
  if (q)
    for (const g of games) {
      for (const t of [g.home, g.away]) if (!teams.has(String(t.id))) teams.set(String(t.id), t);
      if (matches.length < 3 && g.search.includes(q))
        matches.push({
          type: "match",
          id: String(g.id),
          name: g.home.name + " vs " + g.away.name,
          subtitle: g.competition,
          image: teamCrest(g.home.id),
          href: "/match/" + g.id,
        });
    }
  const clubs: SearchResult[] = [];
  for (const team of teams.values()) {
    if (q && !teamIndex(team).includes(q)) continue;
    clubs.push({
      type: "team",
      id: String(team.id),
      name: team.name,
      image: teamCrest(team.id),
      href: "/team/" + team.id,
    });
  }
  if (!q) return clubs.slice(0, 8);
  clubs.sort((a, b) => Number(normalize(b.name) === q) - Number(normalize(a.name) === q));
  const leagues: SearchResult[] = COMPETITIONS.filter((c) => normalize(c.name).includes(q)).map((c) => ({
    id: String(c.id),
    name: c.name,
    type: "league",
    image: leagueLogo(c.id),
    href: "/league/" + c.id,
  }));
  return [...clubs.slice(0, 5), ...matches, ...leagues];
}

export function SearchDialog() {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [session, setSession] = useState<{ games: Game[] } | null>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [response, setResponse] = useState<{
    term: string;
    results: SearchResult[];
    failed?: boolean;
  }>();
  const { teams } = useFavorites();
  const term = query.trim();
  const local = useMemo(
    () => (session ? localResults(term, teams, session.games) : []),
    [term, teams, session],
  );
  const remote = response?.term === term ? response : null;
  const results = [...new Map([...local, ...(remote?.results ?? [])].map((r) => [r.href, r])).values()];
  const pending = term.length >= 2 && !remote;

  useEffect(() => {
    function open(event: Event) {
      setQuery((event as CustomEvent<string>).detail ?? "");
      setActive(0);
      setSession({ games: day });
      dialog.current?.showModal();
      input.current?.focus();
    }
    function shortcuts(e: KeyboardEvent) {
      const typing = (e.target as HTMLElement)?.closest("input,textarea,select,[contenteditable]");
      if ((e.key === "/" && !typing) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k")) {
        e.preventDefault();
        openSearch();
      }
    }
    window.addEventListener("touchline-search", open);
    window.addEventListener("keydown", shortcuts);
    return () => {
      window.removeEventListener("touchline-search", open);
      window.removeEventListener("keydown", shortcuts);
    };
  }, []);

  useEffect(() => {
    if (!session || term.length < 2) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch("/api/search?q=" + encodeURIComponent(term), {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error();
        const results = await res.json();
        if (!controller.signal.aborted) setResponse({ term, results });
      } catch {
        if (!controller.signal.aborted) setResponse({ term, results: [], failed: true });
      }
    }, 130);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [term, session]);

  function close() {
    dialog.current?.close();
  }
  const all = "/search?q=" + encodeURIComponent(term);
  return (
    <>
      <button
        className="global-search"
        onClick={() => openSearch()}
        aria-label="Search teams, players and leagues"
      >
        <SearchIcon size={19} />
        <span>Search teams, players, leagues…</span>
        <kbd>⌘ K</kbd>
      </button>
      <dialog
        ref={dialog}
        aria-label="Search football"
        className="finder"
        onClick={(e) => {
          if (e.target === dialog.current) close();
        }}
        onClose={() => setSession(null)}
      >
        <div>
          <div className="finder-bar">
            <SearchIcon />
            <input
              ref={input}
              placeholder="Search teams, players, leagues…"
              aria-label="Search football"
              value={query}
              maxLength={80}
              autoComplete="off"
              spellCheck={false}
              onChange={(e) => {
                setActive(0);
                setQuery(e.target.value);
              }}
              onKeyDown={(e) => {
                if (e.nativeEvent.isComposing) return;
                if (e.key === "Enter" && (results[active] || term.length >= 2)) {
                  e.preventDefault();
                  close();
                  router.push(results[active]?.href ?? all);
                } else if (results.length && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
                  e.preventDefault();
                  const n = (active + (e.key === "ArrowUp" ? -1 : 1) + results.length) % results.length;
                  setActive(n);
                  document.getElementById("suggestion-" + n)?.scrollIntoView({ block: "nearest" });
                }
              }}
            />
            <button className="icon-btn" onClick={close} aria-label="Close search">
              <CloseIcon />
            </button>
          </div>
          <div className="finder-list">
            <p aria-live="polite">
              {!term
                ? "Your teams & popular clubs"
                : pending
                  ? "Searching…"
                  : remote?.failed
                    ? "Global search unavailable · local results"
                    : results.length
                      ? "Top results"
                      : "No results. Try another spelling."}
            </p>
            {results.map((r, i) => (
              <div
                key={r.href}
                className="suggestion"
                id={"suggestion-" + i}
                data-active={active === i}
                onMouseMove={() => setActive(i)}
              >
                <Link href={r.href} prefetch={false} onClick={close}>
                  {r.image && <SafeImage src={r.image} label={r.name} alt="" width={30} height={30} />}
                  <div>
                    <strong>{r.name}</strong>
                    <small>
                      {r.type}
                      {r.subtitle ? " · " + r.subtitle : ""}
                    </small>
                  </div>
                  {r.type !== "team" && <ChevronRightIcon size={17} />}
                </Link>
                {r.type === "team" && <Follow team={{ id: r.id, name: r.name }} />}
              </div>
            ))}
          </div>
          {term.length >= 2 && (
            <Link href={all} prefetch={false} onClick={close} className="all-results">
              See all results for “{term}” <ChevronRightIcon size={16} />
            </Link>
          )}
        </div>
      </dialog>
    </>
  );
}
