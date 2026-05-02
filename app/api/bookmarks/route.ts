import { tweets, CURRENT_USER_ID, enrichTweet } from "@/lib/store";

// GET /api/bookmarks — returns tweets bookmarked by CURRENT_USER_ID, enriched
export async function GET() {
  const bookmarked = tweets
    .filter((t) => t.bookmarkedBy.includes(CURRENT_USER_ID))
    .map(enrichTweet);

  return Response.json(bookmarked);
}
