import { Router } from "express";
import { v4 as uuidv4 } from "uuid";
import { apiPool } from "../config/database.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

router.get("/", authenticate, async (req, res) => {
  try {
    const [rows] = await apiPool.query(
      "SELECT n.*, u.username, u.display_name, u.avatar_url " +
      "FROM notifications n " +
      "JOIN users u ON u.id = n.from_user_id " +
      "WHERE n.user_id = ? ORDER BY n.created_at DESC LIMIT 50",
      [req.user.userId]
    );

    const enriched = rows.map((n) => ({
      id: n.id,
      type: n.type,
      fromUserId: n.from_user_id,
      tweetId: n.tweet_id,
      content: n.content,
      read: Boolean(n.is_read),
      createdAt: n.created_at,
      fromUser: {
        id: n.from_user_id,
        username: n.username,
        displayName: n.display_name,
        avatarUrl: n.avatar_url,
      },
    }));

    res.json(enriched);
  } catch (err) {
    console.error("Notifications error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Mark all as read
router.post("/read-all", authenticate, async (req, res) => {
  try {
    await apiPool.query(
      "UPDATE notifications SET is_read = TRUE WHERE user_id = ? AND is_read = FALSE",
      [req.user.userId]
    );
    res.json({ message: "All notifications marked as read" });
  } catch (err) {
    console.error("Mark read error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
