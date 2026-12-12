import { searchFotMob } from "@/lib/fotmob";

export async function GET(request: Request) {
  const term = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  if (term.length < 2 || term.length > 80) return Response.json([], { status: 400 });
  try {
    return Response.json(await searchFotMob(term), {
      headers: { "Cache-Control": "public, max-age=120, s-maxage=300" },
    });
  } catch {
    return Response.json([], { status: 503 });
  }
}
