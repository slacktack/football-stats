import { test } from "node:test";
import assert from "node:assert/strict";
import { matchday, matchesFilter, normalize, teamIndex } from "../build/tests/matchday.js";
import { youtubeId } from "../build/tests/match-players.js";

const none = { teams: [], matches: [] };
const utcTime = "2026-12-12T17:30:00Z";
const live = { started: true };
function fixture(id, club, status = live) {
  return {
    id,
    home: { id: club, name: "Club " + club },
    away: { id: 990000 + id, name: "Away " + id },
    status: { utcTime, ...status },
  };
}
function group(matches) {
  return { id: 47, name: "Premier League", ccode: "ENG", matches };
}
test("match pins, follows and popular clubs outrank other fixtures without duplicates", () => {
  const groups = [
    group([fixture(1, 90000), fixture(2, 8456), fixture(3, 90001, {}), fixture(4, 90002)]),
    group([fixture(1, 90000)]),
  ];
  const ranked = matchday(groups, { teams: [{ id: "90001", name: "Followed" }], matches: ["4"] });
  assert.deepEqual(
    ranked.map((g) => g.id),
    [4, 3, 2, 1],
  );
  assert.deepEqual(
    ranked.filter((g) => matchesFilter(g, "favorites")).map((g) => g.id),
    [4, 3],
  );
  assert.deepEqual(
    matchday(groups, none).map((g) => g.id),
    [2, 1, 4, 3],
  );
});
test("live, finished, scheduled and cancelled games stay distinct", () => {
  const games = matchday(
    [
      group([
        fixture(1, 1),
        fixture(2, 2, { finished: true }),
        fixture(3, 3, {}),
        fixture(4, 4, { cancelled: true }),
      ]),
    ],
    none,
  );
  for (const [filter, id] of [
    ["live", 1],
    ["finished", 2],
    ["upcoming", 3],
  ]) {
    assert.deepEqual(
      games.filter((g) => matchesFilter(g, filter)).map((g) => g.id),
      [id],
    );
  }
});
test("search normalizes aliases, accents, punctuation and non-Latin names", () => {
  for (const [id, name, q] of [
    [8456, "Manchester City", "man city"],
    ["8634", "Barcelona", "Barça"],
    [9847, "Paris Saint-Germain", "PSG"],
    [0, "São Paulo", "sao paulo"],
    [1, "東京", "東京"],
  ]) {
    assert.ok(teamIndex({ id, name }).includes(normalize(q)));
  }
});
test("fixtures after the first rendered batch remain searchable", () => {
  const games = matchday([group(Array.from({ length: 1500 }, (_, i) => fixture(i, 100000 + i)))], none);
  assert.equal(games.length, 1500);
  assert.equal(games.find((g) => g.search.includes("away 1499")).id, 1499);
});
test("YouTube URLs support multiple formats and preserve the full video ID", () => {
  const id = "abc-_123456";
  for (const url of [
    id,
    "https://youtu.be/" + id + "?si=a",
    "https://m.youtube.com/watch?list=1&amp;v=" + id,
    "//www.youtube-nocookie.com/embed/" + id,
    "youtube.com/shorts/" + id,
    "https://www.youtube.com/live/" + id,
  ]) {
    assert.equal(youtubeId(url), id);
  }
  for (const url of [
    "https://notyoutube.com/watch?v=" + id,
    "https://youtu.be/" + id + "a",
    "https://www.youtube.com/watch?v=short",
    "",
    undefined,
  ]) {
    assert.equal(youtubeId(url), null);
  }
});
