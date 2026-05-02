import { Router } from "express";
import { v4 as uuidv4 } from "uuid";
import { apiPool } from "../config/database.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

// Helper: enrich a tweet row with user + like/bookmark status
async function enrichTweet(tweet, currentUserId) {
  const [users] = await apiPool.query(
    "SELECT id, username, display_name, avatar_url FROM users WHERE id = ?",
    [tweet.user_id]
  );

  const [likes] = await apiPool.query(
    "SELECT COUNT(*) AS cnt FROM tweet_likes WHERE tweet_id = ?",
    [tweet.id]
  );
  const [userLike] = await apiPool.query(
    "SELECT 1 FROM tweet_likes WHERE user_id = ? AND tweet_id = ?",
    [currentUserId, tweet.id]
  );
  const [bookmark] = await apiPool.query(
    "SELECT 1 FROM bookmarks WHERE user_id = ? AND tweet_id = ?",
    [currentUserId, tweet.id]
  );

  return {
    id: tweet.id,
    content: tweet.content,
    createdAt: tweet.created_at,
    likes: [],
    retweetCount: tweet.retweet_count || 0,
    replyCount: tweet.reply_count || 0,
    parentId: tweet.parent_id,
    bookmarkedBy: [],
    user: users[0] ? {
      id: users[0].id,
      username: users[0].username,
      displayName: users[0].display_name,
      avatarUrl: users[0].avatar_url,
    } : null,
    likeCount: likes[0].cnt,
    isLiked: userLike.length > 0,
    isBookmarked: bookmark.length > 0,
  };
}

// ─── GET /api/tweets ─────────────────────────────────────
router.get("/", authenticate, async (req, res) => {
  try {
    const [rows] = await apiPool.query(
      "SELECT t.*, (SELECT COUNT(*) FROM retweets WHERE tweet_id = t.id) AS retweet_count, " +
      "(SELECT COUNT(*) FROM tweets WHERE parent_id = t.id) AS reply_count " +
      "FROM tweets t ORDER BY t.created_at DESC LIMIT 50"
    );
    const enriched = await Promise.all(rows.map((t) => enrichTweet(t, req.user.userId)));
    res.json(enriched);
  } catch (err) {
    console.error("Get tweets error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ─── POST /api/tweets ────────────────────────────────────
router.post("/", authenticate, async (req, res) => {
  try {
    const { content, parentId } = req.body;
    if (!content || content.trim().length === 0) {
      return res.status(400).json({ error: "Content is required" });
    }
    if (content.length > 280) {
      return res.status(400).json({ error: "Tweet must be 280 characters or less" });
    }

    const id = uuidv4();
    await apiPool.query(
      "INSERT INTO tweets (id, user_id, content, parent_id) VALUES (?, ?, ?, ?)",
      [id, req.user.userId, content.trim(), parentId || null]
    );

    const [tweets] = await apiPool.query("SELECT * FROM tweets WHERE id = ?", [id]);
    const enriched = await enrichTweet(tweets[0], req.user.userId);
    res.status(201).json(enriched);
  } catch (err) {
    console.error("Create tweet error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ─── POST /api/tweets/:id/like ───────────────────────────
router.post("/:id/like", authenticate, async (req, res) => {
  try {
    const [tweets] = await apiPool.query("SELECT id FROM tweets WHERE id = ?", [req.params.id]);
    if (tweets.length === 0) {
      return res.status(404).json({ error: "Tweet not found" });
    }

    const [existing] = await apiPool.query(
      "SELECT 1 FROM tweet_likes WHERE user_id = ? AND tweet_id = ?",
      [req.user.userId, req.params.id]
    );

    if (existing.length > 0) {
      await apiPool.query(
        "DELETE FROM tweet_likes WHERE user_id = ? AND tweet_id = ?",
        [req.user.userId, req.params.id]
      );
    } else {
      await apiPool.query(
        "INSERT INTO tweet_likes (user_id, tweet_id) VALUES (?, ?)",
        [req.user.userId, req.params.id]
      );
    }

    const [count] = await apiPool.query(
      "SELECT COUNT(*) AS cnt FROM tweet_likes WHERE tweet_id = ?",
      [req.params.id]
    );

    res.json({
      id: req.params.id,
      likeCount: count[0].cnt,
      isLiked: existing.length === 0,
    });
  } catch (err) {
    console.error("Like error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ─── GET /api/tweets/:id ─────────────────────────────────
router.get("/:id", authenticate, async (req, res) => {
  try {
    const [tweets] = await apiPool.query("SELECT * FROM tweets WHERE id = ?", [req.params.id]);
    if (tweets.length === 0) {
      return res.status(404).json({ error: "Tweet not found" });
    }
    const enriched = await enrichTweet(tweets[0], req.user.userId);
    res.json(enriched);
  } catch (err) {
    console.error("Get tweet error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
