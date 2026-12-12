import { Suspense } from "react";
import { connection } from "next/server";
import { MatchBoard } from "@/components/match-board";
import { SkeletonRows } from "@/components/ui";
import { getMatchday } from "@/lib/matchday-data";
import { buildDateStrip, parseDateParam, toDateParam, todayParam } from "@/lib/format";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default function HomePage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense
      fallback={
        <div className="shell py-6">
          <SkeletonRows rows={6} />
        </div>
      }
    >
      <HomeContent searchParams={searchParams} />
    </Suspense>
  );
}

async function HomeContent({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  await connection();
  const date = parseDateParam(typeof params.date === "string" ? params.date : undefined);
  const selected = toDateParam(date);
  const data = await getMatchday(selected).catch(() => null);
  return (
    <MatchBoard
      key={selected}
      groups={data?.groups ?? []}
      tag={data?.tag}
      days={buildDateStrip(date, 3)}
      selected={selected}
      today={todayParam()}
      unavailable={!data}
    />
  );
}
