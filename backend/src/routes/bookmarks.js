import { Router } from "express";
import { apiPool } from "../config/database.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

router.get("/", authenticate, async (req, res) => {
  try {
    const [rows] = await apiPool.query(
      "SELECT t.id, t.content, t.created_at, t.user_id " +
      "FROM bookmarks b JOIN tweets t ON t.id = b.tweet_id " +
      "WHERE b.user_id = ? ORDER BY b.created_at DESC",
      [req.user.userId]
    );

    const enriched = await Promise.all(rows.map(async (tweet) => {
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
        [req.user.userId, tweet.id]
      );
      return {
        id: tweet.id,
        content: tweet.content,
        createdAt: tweet.created_at,
        user: users[0] ? {
          id: users[0].id,
          username: users[0].username,
          displayName: users[0].display_name,
          avatarUrl: users[0].avatar_url,
        } : null,
        likeCount: likes[0].cnt,
        isLiked: userLike.length > 0,
        isBookmarked: true,
      };
    }));

    res.json(enriched);
  } catch (err) {
    console.error("Bookmarks error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Toggle bookmark
router.post("/:tweetId", authenticate, async (req, res) => {
  try {
    const [existing] = await apiPool.query(
      "SELECT 1 FROM bookmarks WHERE user_id = ? AND tweet_id = ?",
      [req.user.userId, req.params.tweetId]
    );
    if (existing.length > 0) {
      await apiPool.query(
        "DELETE FROM bookmarks WHERE user_id = ? AND tweet_id = ?",
        [req.user.userId, req.params.tweetId]
      );
      res.json({ bookmarked: false });
    } else {
      await apiPool.query(
        "INSERT INTO bookmarks (user_id, tweet_id) VALUES (?, ?)",
        [req.user.userId, req.params.tweetId]
      );
      res.json({ bookmarked: true });
    }
  } catch (err) {
    console.error("Bookmark toggle error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
