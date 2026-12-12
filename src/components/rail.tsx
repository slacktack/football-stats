"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { COMPETITIONS, POPULAR } from "@/lib/matchday";
import { leagueLogo, teamCrest } from "@/lib/assets";
import { openSearch, RailNav } from "./rail-ui";
import { Follow, useFavorites } from "./favorites";
import { ChevronRightIcon, SearchIcon } from "./icons";
import { SafeImage } from "./safe-image";

export function Rail() {
  const { teams } = useFavorites();
  const path = usePathname();
  const shortcuts = teams.length ? teams : POPULAR.slice(0, 5);
  return (
    <aside className="side-nav" aria-label="Football shortcuts">
      <RailNav />
      <section>
        <h2>
          {teams.length ? "My teams" : "Popular teams"}
          <button
            aria-label="Find a team to follow"
            title="Find a team to follow"
            onClick={() => openSearch()}
          >
            +
          </button>
        </h2>
        {shortcuts.map((team) => (
          <div key={team.id} className="side-club">
            <Link
              href={`/team/${team.id}`}
              prefetch={false}
              aria-label={team.name}
              title={team.name}
              aria-current={path === `/team/${team.id}` ? "page" : undefined}
            >
              <SafeImage src={teamCrest(team.id)} alt="" label={team.name} height={23} width={23} />
              <span>{team.name}</span>
            </Link>
            <Follow team={team} />
          </div>
        ))}
        <button className="side-more" onClick={() => openSearch()} title="Find teams">
          <SearchIcon size={17} />
          <span>Find teams</span>
        </button>
      </section>
      <section>
        <h2>Top leagues</h2>
        {COMPETITIONS.map(({ id, name }) => (
          <Link
            href={`/league/${id}`}
            key={id}
            prefetch={false}
            title={name}
            aria-label={name}
            aria-current={path === `/league/${id}` ? "page" : undefined}
          >
            <SafeImage
              className="league-logo"
              src={leagueLogo(id)}
              alt=""
              label={name}
              width={23}
              height={23}
            />
            <span>{name}</span>
          </Link>
        ))}
        <Link href="/leagues" className="side-more" title="All leagues">
          <ChevronRightIcon size={17} />
          <span>All leagues</span>
        </Link>
      </section>
    </aside>
  );
}
