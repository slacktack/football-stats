import { isLive } from "./format";
import type { LeagueWithMatches, MatchSummary, TeamRef } from "./types";

export const COMPETITIONS = [
  { id: 47, name: "Premier League", region: "England" },
  { id: 42, name: "Champions League", region: "Europe" },
  { id: 87, name: "LaLiga", region: "Spain" },
  { id: 55, name: "Serie A", region: "Italy" },
  { id: 54, name: "Bundesliga", region: "Germany" },
  { id: 53, name: "Ligue 1", region: "France" },
  { id: 73, name: "Europa League", region: "Europe" },
];

export const POPULAR: TeamRef[] = [
  { id: 8456, name: "Manchester City", shortName: "Man City" },
  { id: 8634, name: "Barcelona" },
  { id: 8633, name: "Real Madrid" },
  { id: 9825, name: "Arsenal" },
  { id: 8650, name: "Liverpool" },
  { id: 8455, name: "Chelsea" },
  { id: 10260, name: "Manchester United", shortName: "Man Utd" },
  { id: 9823, name: "Bayern Munich" },
  { id: 9847, name: "Paris Saint-Germain", shortName: "PSG" },
  { id: 8636, name: "Inter" },
  { id: 8686, name: "Roma" },
  { id: 9885, name: "Juventus" },
  { id: 8564, name: "AC Milan" },
  { id: 8586, name: "Tottenham Hotspur", shortName: "Spurs" },
  { id: 9789, name: "Borussia Dortmund" },
  { id: 9906, name: "Atlético Madrid" },
];
const aliases: Record<string, string> = {
  8456: "mcfc manc",
  8634: "barca fcb",
  8633: "rmcf los blancos",
  10260: "man united mufc manu",
  8650: "lfc",
  8455: "cfc",
  9825: "afc gunners",
  9789: "bvb",
  9823: "bayern munchen",
  8636: "inter milan internazionale",
  9906: "atleti",
  8586: "tottenham hotspur spurs",
};
const clubs = new Map(POPULAR.map((team, rank) => [String(team.id), { team, rank }]));
const leagues = new Map(COMPETITIONS.map(({ id }, rank) => [id, rank]));
export const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

export function teamIndex(team: TeamRef) {
  const known = clubs.get(String(team.id))?.team;
  return normalize(
    [team.name, team.shortName, known?.name, known?.shortName, aliases[team.id]].join(" "),
  );
}

export type Saved = { teams: TeamRef[]; matches: string[] };
export type Game = MatchSummary & { competition: string; search: string; rank: number; saved: boolean };
export const filters = ["all", "live", "upcoming", "finished", "favorites"] as const;
export type Filter = (typeof filters)[number];

export function matchday(groups: LeagueWithMatches[], saved: Saved) {
  const teams = new Set(saved.teams.map((t) => String(t.id)));
  const pins = new Set(saved.matches);
  const seen = new Set<string>();
  const games: Game[] = [];
  for (const group of groups) {
    const leagueId = Number(group.primaryId ?? group.id);
    const leagueRank = leagues.get(leagueId) ?? 20;
    const competition = group.name;
    const leagueKey = normalize(competition + " " + group.ccode);
    for (const game of group.matches) {
      const id = String(game.id);
      if (seen.has(id)) continue;
      seen.add(id);
      const sides = [game.home, game.away];
      const favorite = sides.some((t) => teams.has(String(t.id)));
      const ranks = sides.map((t) => clubs.get(String(t.id))?.rank ?? 100);
      // Explicit pins, followed sides, big clubs, then major competitions.
      const priority = pins.has(id) ? 0 : favorite ? 1 : Math.min(...ranks) < 100 ? 2 : 3;
      const rank =
        priority * 1e6 +
        (game.status.cancelled ? 5e5 : 0) +
        (isLive(game.status) ? 0 : game.status.finished ? 2e4 : 1e4) +
        Math.min(...ranks) * 50 +
        leagueRank;
      games.push({
        ...game,
        leagueId,
        competition,
        rank,
        saved: priority < 2,
        search: [teamIndex(game.home), teamIndex(game.away), leagueKey].join(" "),
      });
    }
  }
  return games.sort((a, b) => a.rank - b.rank || a.status.utcTime.localeCompare(b.status.utcTime));
}

export function matchesFilter(game: Game, filter: Filter) {
  const s = game.status;
  switch (filter) {
    case "live":
      return isLive(s);
    case "upcoming":
      return !s.started && !s.finished && !s.cancelled;
    case "finished":
      return Boolean(s.finished);
    case "favorites":
      return game.saved;
    default:
      return true;
  }
}
