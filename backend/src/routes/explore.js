import { Router } from "express";
import { apiPool } from "../config/database.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

router.get("/", authenticate, async (req, res) => {
  try {
    const q = (req.query.q || "").toString().trim();

    // Trending topics (static for now)
    const trending = [
      { id: "trend-1", category: "Technology", topic: "Next.js", tweetCount: 125000 },
      { id: "trend-2", category: "Technology", topic: "AI", tweetCount: 98000 },
      { id: "trend-3", category: "Science", topic: "SpaceX Starship", tweetCount: 74000 },
      { id: "trend-4", category: "Entertainment", topic: "OpenAI", tweetCount: 65000 },
      { id: "trend-5", category: "Technology", topic: "TypeScript", tweetCount: 42000 },
      { id: "trend-6", category: "Business", topic: "Tesla", tweetCount: 38000 },
      { id: "trend-7", category: "Technology", topic: "Zooder", tweetCount: 15000 },
    ];

    let results = [];
    if (q) {
      const [rows] = await apiPool.query(
        "SELECT id, content, created_at, user_id FROM tweets WHERE content LIKE ? ORDER BY created_at DESC LIMIT 20",
        [`%${q}%`]
      );
      results = await Promise.all(rows.map(async (tweet) => {
        const [users] = await apiPool.query(
          "SELECT id, username, display_name, avatar_url FROM users WHERE id = ?",
          [tweet.user_id]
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
        };
      }));
    }

    res.json({ trending, results });
  } catch (err) {
    console.error("Explore error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
