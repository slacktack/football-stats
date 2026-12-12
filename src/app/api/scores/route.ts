import { getMatchday } from "@/lib/matchday-data";
import { parseDateParam, toDateParam } from "@/lib/format";

export async function GET(request: Request) {
  const date = new URL(request.url).searchParams.get("date");
  if (!date || !/^\d{8}$/.test(date) || toDateParam(parseDateParam(date)) !== date) {
    return new Response(null, { status: 400 });
  }
  try {
    const { json, tag } = await getMatchday(date);
    const headers = {
      ETag: tag,
      "Cache-Control": "private, no-cache",
      "Content-Type": "application/json",
    };
    if (request.headers.get("if-none-match") === tag) {
      return new Response(null, { status: 304, headers });
    }
    return new Response(json, { headers });
  } catch {
    return new Response(null, { status: 503 });
  }
}
