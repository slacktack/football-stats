"use client";

import { useSyncExternalStore } from "react";
import type { Saved } from "@/lib/matchday";
import type { TeamRef } from "@/lib/types";
import { StarIcon } from "./icons";

const key = "touchline-favorites-v1";
const empty: Saved = { teams: [], matches: [] };
let current = empty;
let loaded = false;

function read() {
  if (!loaded) {
    loaded = true;
    try {
      const data = JSON.parse(localStorage.getItem(key) ?? "null");
      current =
        Array.isArray(data?.teams) &&
        Array.isArray(data.matches) &&
        data.teams.every((t: TeamRef) => t?.id && typeof t.name === "string")
          ? data
          : empty;
    } catch {
      current = empty;
    }
  }
  return current;
}
function subscribe(notify: () => void) {
  function sync(event: StorageEvent) {
    if (event.key === key || event.key === null) {
      loaded = false;
      notify();
    }
  }
  window.addEventListener(key, notify);
  window.addEventListener("storage", sync);
  return () => {
    window.removeEventListener(key, notify);
    window.removeEventListener("storage", sync);
  };
}
function save(value: Saved) {
  current = value;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* Session only. */
  }
  window.dispatchEvent(new Event(key));
}
export function useFavorites() {
  return useSyncExternalStore(subscribe, read, () => empty);
}
export function Follow({ team, label = false }: { team: TeamRef; label?: boolean }) {
  const saved = useFavorites();
  const same = (t: TeamRef) => String(team.id) === String(t.id);
  const on = saved.teams.some(same);
  const text = (on ? "Unfollow " : "Follow ") + team.name;
  return (
    <button
      type="button"
      className={label ? "follow-team" : "favorite"}
      title={text}
      aria-label={text}
      aria-pressed={on}
      onClick={() =>
        save({
          ...saved,
          teams: on
            ? saved.teams.filter((t) => !same(t))
            : [{ id: team.id, name: team.name, shortName: team.shortName }, ...saved.teams],
        })
      }
    >
      <StarIcon size={17} fill={on ? "currentColor" : "none"} />
      {label && (on ? "Following" : "Follow")}
    </button>
  );
}
export function MatchStar({ id, name, pinned }: { id: number; name: string; pinned: boolean }) {
  const text = (pinned ? "Unpin " : "Pin ") + name;
  return (
    <button
      type="button"
      className="favorite"
      title={text}
      aria-pressed={pinned}
      aria-label={text}
      onClick={() => {
        const saved = read();
        save({
          ...saved,
          matches: pinned
            ? saved.matches.filter((x) => x !== String(id))
            : [String(id), ...saved.matches],
        });
      }}
    >
      <StarIcon size={18} fill={pinned ? "currentColor" : "none"} />
    </button>
  );
}
