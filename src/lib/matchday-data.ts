import { createHash } from "node:crypto";
import { getMatchesByDate } from "./fotmob";
import type { TeamRef } from "./types";

function side({ id, name, shortName, score }: TeamRef) {
  return { id, name, shortName, score };
}

export async function getMatchday(selected: string) {
  const data = await getMatchesByDate(selected);
  // A busy Saturday can have over a thousand fixtures. Keep only display fields
  // in the client payload and let search cover the whole day, including hidden rows.
  const groups = data.leagues.map(({ id, primaryId, name, ccode, matches }) => ({
    id,
    primaryId,
    name,
    ccode,
    matches: matches.map(({ id, leagueId, home, away, status: s }) => ({
      id,
      leagueId,
      home: side(home),
      away: side(away),
      status: {
        utcTime: s.utcTime,
        started: s.started,
        finished: s.finished,
        cancelled: s.cancelled,
        scoreStr: s.scoreStr,
        reason: s.reason && { short: s.reason.short },
        liveTime: s.liveTime && { short: s.liveTime.short },
        numberOfHomeRedCards: s.numberOfHomeRedCards,
        numberOfAwayRedCards: s.numberOfAwayRedCards,
      },
    })),
  }));
  const json = JSON.stringify(groups);
  const tag = '"' + createHash("sha256").update(json).digest("base64url") + '"';
  return { groups, tag, json };
}
