"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useSyncExternalStore } from "react";
import { ActivityIcon, StarIcon, TrophyIcon, HomeIcon, SearchIcon } from "./icons";

function subscribe(notify: () => void) {
  window.addEventListener("touchline-rail", notify);
  return () => window.removeEventListener("touchline-rail", notify);
}
export function CollapseButton() {
  const compact = useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.rail === "compact",
    () => false,
  );
  const label = compact ? "Expand sidebar" : "Collapse sidebar";
  return (
    <button
      className="icon-btn fold"
      title={label}
      aria-label={label}
      aria-expanded={!compact}
      onClick={() => {
        if (compact) delete document.documentElement.dataset.rail;
        else document.documentElement.dataset.rail = "compact";
        try {
          localStorage.setItem("touchline-rail", compact ? "0" : "1");
        } catch {}
        window.dispatchEvent(new Event("touchline-rail"));
      }}
    >
      <svg
        width="19"
        height="19"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        aria-hidden="true"
      >
        <rect x="2" y="4" width="20" height="16" rx="3" />
        <path d="M9 4v16" />
      </svg>
    </button>
  );
}

const navigation = [
  { href: "/", label: "Matches", Icon: HomeIcon },
  { href: "/?filter=live", label: "Live now", Icon: ActivityIcon },
  { href: "/?filter=favorites", label: "Favorites", Icon: StarIcon },
  { href: "/leagues", label: "Leagues", Icon: TrophyIcon },
];

export function openSearch(term = "") {
  window.dispatchEvent(new CustomEvent("touchline-search", { detail: term }));
}
export function RailNav({ mobile = false }: { mobile?: boolean }) {
  const path = usePathname();
  const filter = useSearchParams().get("filter");
  const active =
    path === "/"
      ? filter === "live" || filter === "favorites"
        ? "/?filter=" + filter
        : "/"
      : path.startsWith("/league")
        ? "/leagues"
        : path;
  return (
    <nav className={mobile ? "mobile-nav" : "rail-links"} aria-label="Primary">
      {navigation.map(({ href, label, Icon }) => (
        <Link
          key={href}
          href={href}
          prefetch={false}
          aria-label={label}
          title={label}
          aria-current={active === href ? "page" : undefined}
        >
          <Icon size={20} />
          <span>{label}</span>
        </Link>
      ))}
      {mobile && (
        <button onClick={() => openSearch()}>
          <SearchIcon size={20} />
          <span>Search</span>
        </button>
      )}
    </nav>
  );
}
