import { NextRequest } from "next/server";
import { tweets, CURRENT_USER_ID, getNextTweetId, enrichTweet } from "@/lib/store";
import { TweetWithUser } from "@/lib/types";

// GET /api/tweets — returns the feed (all tweets, newest first)
export async function GET() {
  const enriched = tweets
    .map(enrichTweet)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return Response.json(enriched);
}

// POST /api/tweets — create a new tweet
export async function POST(request: NextRequest) {
  const body = await request.json();
  const { content } = body as { content: string };

  if (!content || typeof content !== "string" || content.trim().length === 0) {
    return Response.json({ error: "Content is required" }, { status: 400 });
  }

  if (content.length > 280) {
    return Response.json({ error: "Tweet must be 280 characters or less" }, { status: 400 });
  }

  const newTweet = {
    id: getNextTweetId(),
    userId: CURRENT_USER_ID,
    content: content.trim(),
    createdAt: new Date().toISOString(),
    likes: [],
  };

  tweets.unshift(newTweet);

  return Response.json(enrichTweet(newTweet), { status: 201 });
}
