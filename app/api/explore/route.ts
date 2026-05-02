import { NextRequest } from "next/server";
import { tweets, trending, enrichTweet } from "@/lib/store";
import { TrendingTopic } from "@/lib/types";

// GET /api/explore?q= — returns trending topics and optionally filtered tweets
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q");

  let results: ReturnType<typeof enrichTweet>[] = [];

  if (q && q.trim().length > 0) {
    const query = q.trim().toLowerCase();
    results = tweets
      .filter((t) => t.content.toLowerCase().includes(query))
      .map(enrichTweet);
  }

  return Response.json({
    trending,
    results,
  });
}
