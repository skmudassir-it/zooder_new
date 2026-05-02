import { NextRequest } from "next/server";
import { users, tweets, enrichTweet } from "@/lib/store";

// GET /api/users/[username]/tweets — returns tweets by that user, enriched, newest first
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  const { username } = await params;

  const userEntry = Array.from(users.values()).find(
    (u) => u.username === username
  );

  if (!userEntry) {
    return Response.json({ error: "User not found" }, { status: 404 });
  }

  const userTweets = tweets
    .filter((t) => t.userId === userEntry.id)
    .map(enrichTweet)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return Response.json(userTweets);
}
