import { tweets, CURRENT_USER_ID } from "@/lib/store";

// POST /api/tweets/[id]/like — toggle like on a tweet
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const tweet = tweets.find((t) => t.id === id);

  if (!tweet) {
    return Response.json({ error: "Tweet not found" }, { status: 404 });
  }

  const hasLiked = tweet.likes.includes(CURRENT_USER_ID);

  if (hasLiked) {
    tweet.likes = tweet.likes.filter((uid) => uid !== CURRENT_USER_ID);
  } else {
    tweet.likes = [...tweet.likes, CURRENT_USER_ID];
  }

  return Response.json({
    id: tweet.id,
    likeCount: tweet.likes.length,
    isLiked: !hasLiked,
  });
}
