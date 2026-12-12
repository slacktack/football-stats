import { getLeague } from "@/lib/fotmob";
import { COMPETITIONS } from "@/lib/matchday";

export async function GET(request: Request) {
  const id = Number(new URL(request.url).searchParams.get("league"));
  if (!COMPETITIONS.some((c) => c.id === id)) return Response.json([], { status: 400 });
  try {
    const league = await getLeague(id);
    const rows = league.table?.[0]?.data?.table?.all ?? [];
    const leaders = (league.stats?.players ?? [])
      .filter(
        (group) =>
          /^(top scorers?|goals|assists|fotmob rating|rating)$/i.test(group.header) &&
          group.topThree?.length,
      )
      .map((group) => ({
        label: /rating/i.test(group.header)
          ? "Rating"
          : /assists/i.test(group.header)
            ? "Assists"
            : "Goals",
        players: group.topThree?.map(({ id, name, teamName, value }) => ({ id, name, teamName, value })),
      }));
    return Response.json(
      {
        leaders,
        rows: rows
          .slice(0, 6)
          .map(({ id, name, idx, played, goalConDiff, pts }) => ({
            id,
            name,
            idx,
            played,
            goalConDiff,
            pts,
          })),
      },
      {
        headers: { "Cache-Control": "public, max-age=120, s-maxage=300" },
      },
    );
  } catch {
    return Response.json([], { status: 503 });
  }
}
