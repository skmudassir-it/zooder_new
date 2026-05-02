import { Router } from "express";
import { apiPool } from "../config/database.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

// ─── GET /api/users/:username ────────────────────────────
router.get("/:username", authenticate, async (req, res) => {
  try {
    const [users] = await apiPool.query(
      "SELECT id, username, display_name, bio, location, website, avatar_url, header_url, joined_date " +
      "FROM users WHERE username = ?",
      [req.params.username]
    );
    if (users.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }
    const user = users[0];

    const [tweetCount] = await apiPool.query(
      "SELECT COUNT(*) AS cnt FROM tweets WHERE user_id = ?",
      [user.id]
    );
    const [followerCount] = await apiPool.query(
      "SELECT COUNT(*) AS cnt FROM follows WHERE following_id = ?",
      [user.id]
    );
    const [followingCount] = await apiPool.query(
      "SELECT COUNT(*) AS cnt FROM follows WHERE follower_id = ?",
      [user.id]
    );

    res.json({
      id: user.id,
      username: user.username,
      displayName: user.display_name,
      bio: user.bio,
      location: user.location,
      website: user.website,
      avatarUrl: user.avatar_url,
      headerUrl: user.header_url,
      joinedDate: user.joined_date,
      tweetCount: tweetCount[0].cnt,
      followerCount: followerCount[0].cnt,
      followingCount: followingCount[0].cnt,
    });
  } catch (err) {
    console.error("Get user error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ─── PATCH /api/users/:username ──────────────────────────
router.patch("/:username", authenticate, async (req, res) => {
  try {
    // Only the current user can update their own profile
    const [users] = await apiPool.query("SELECT id FROM users WHERE username = ?", [req.params.username]);
    if (users.length === 0) return res.status(404).json({ error: "User not found" });
    if (users[0].id !== req.user.userId) {
      return res.status(403).json({ error: "Cannot edit another user" });
    }

    const { bio, displayName, location, website, headerUrl, avatarUrl } = req.body;
    const updates = [];
    const values = [];

    if (bio !== undefined) { updates.push("bio = ?"); values.push(bio); }
    if (displayName !== undefined) { updates.push("display_name = ?"); values.push(displayName); }
    if (location !== undefined) { updates.push("location = ?"); values.push(location); }
    if (website !== undefined) { updates.push("website = ?"); values.push(website); }
    if (headerUrl !== undefined) { updates.push("header_url = ?"); values.push(headerUrl); }
    if (avatarUrl !== undefined) { updates.push("avatar_url = ?"); values.push(avatarUrl); }

    if (updates.length === 0) {
      return res.status(400).json({ error: "No fields to update" });
    }

    values.push(req.params.username);
    await apiPool.query(
      `UPDATE users SET ${updates.join(", ")} WHERE username = ?`,
      values
    );

    const [updated] = await apiPool.query(
      "SELECT display_name, bio, location, website, header_url, avatar_url FROM users WHERE username = ?",
      [req.params.username]
    );

    res.json({
      displayName: updated[0].display_name,
      bio: updated[0].bio,
      location: updated[0].location,
      website: updated[0].website,
      headerUrl: updated[0].header_url,
      avatarUrl: updated[0].avatar_url,
    });
  } catch (err) {
    console.error("Update user error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ─── GET /api/users/:username/tweets ─────────────────────
router.get("/:username/tweets", authenticate, async (req, res) => {
  try {
    const [users] = await apiPool.query("SELECT id FROM users WHERE username = ?", [req.params.username]);
    if (users.length === 0) return res.status(404).json({ error: "User not found" });

    const [tweets] = await apiPool.query(
      "SELECT t.*, (SELECT COUNT(*) FROM tweet_likes WHERE tweet_id = t.id) AS like_count " +
      "FROM tweets t WHERE t.user_id = ? AND t.parent_id IS NULL ORDER BY t.created_at DESC",
      [users[0].id]
    );

    // Enrich each tweet
    const enriched = await Promise.all(tweets.map(async (tweet) => {
      const [userLike] = await apiPool.query(
        "SELECT 1 FROM tweet_likes WHERE user_id = ? AND tweet_id = ?",
        [req.user.userId, tweet.id]
      );
      return {
        id: tweet.id,
        content: tweet.content,
        createdAt: tweet.created_at,
        likeCount: tweet.like_count,
        isLiked: userLike.length > 0,
      };
    }));

    res.json(enriched);
  } catch (err) {
    console.error("Get user tweets error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
