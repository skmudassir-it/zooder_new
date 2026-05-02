import { Router } from "express";
import { v4 as uuidv4 } from "uuid";
import { apiPool } from "../config/database.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

// GET /api/conversations
router.get("/", authenticate, async (req, res) => {
  try {
    const [rows] = await apiPool.query(
      "SELECT c.id, c.updated_at, cp.user_id " +
      "FROM conversations c " +
      "JOIN conversation_participants cp ON cp.conversation_id = c.id " +
      "WHERE c.id IN (SELECT conversation_id FROM conversation_participants WHERE user_id = ?) " +
      "ORDER BY c.updated_at DESC",
      [req.user.userId]
    );

    // Group by conversation, get participants
    const convMap = {};
    for (const row of rows) {
      if (!convMap[row.id]) {
        convMap[row.id] = { id: row.id, updatedAt: row.updated_at, participantIds: [] };
      }
      convMap[row.id].participantIds.push(row.user_id);
    }

    // Get last message and enrich participants
    const result = await Promise.all(Object.values(convMap).map(async (conv) => {
      const [lastMsg] = await apiPool.query(
        "SELECT sender_id, content, created_at FROM messages WHERE conversation_id = ? ORDER BY created_at DESC LIMIT 1",
        [conv.id]
      );
      const participants = await Promise.all(conv.participantIds.map(async (pid) => {
        const [u] = await apiPool.query("SELECT id, username, display_name, avatar_url FROM users WHERE id = ?", [pid]);
        return u[0] || null;
      }));

      return {
        id: conv.id,
        participants: participants.filter(Boolean),
        lastMessage: lastMsg[0] ? {
          senderId: lastMsg[0].sender_id,
          content: lastMsg[0].content,
          createdAt: lastMsg[0].created_at,
        } : null,
        updatedAt: conv.updatedAt,
      };
    }));

    res.json(result);
  } catch (err) {
    console.error("Conversations error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/conversations/:id/messages
router.get("/:id/messages", authenticate, async (req, res) => {
  try {
    // Check user is participant
    const [part] = await apiPool.query(
      "SELECT 1 FROM conversation_participants WHERE conversation_id = ? AND user_id = ?",
      [req.params.id, req.user.userId]
    );
    if (part.length === 0) {
      return res.status(403).json({ error: "Not a participant" });
    }

    const [msgs] = await apiPool.query(
      "SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at ASC",
      [req.params.id]
    );
    res.json(msgs);
  } catch (err) {
    console.error("Messages error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/conversations/:id/messages
router.post("/:id/messages", authenticate, async (req, res) => {
  try {
    const { content } = req.body;
    if (!content || content.trim().length === 0) {
      return res.status(400).json({ error: "Content is required" });
    }

    // Check user is participant
    const [part] = await apiPool.query(
      "SELECT 1 FROM conversation_participants WHERE conversation_id = ? AND user_id = ?",
      [req.params.id, req.user.userId]
    );
    if (part.length === 0) {
      return res.status(403).json({ error: "Not a participant" });
    }

    const msgId = uuidv4();
    await apiPool.query(
      "INSERT INTO messages (id, conversation_id, sender_id, content) VALUES (?, ?, ?, ?)",
      [msgId, req.params.id, req.user.userId, content.trim()]
    );
    await apiPool.query(
      "UPDATE conversations SET updated_at = NOW() WHERE id = ?",
      [req.params.id]
    );

    res.status(201).json({
      id: msgId,
      conversationId: req.params.id,
      senderId: req.user.userId,
      content: content.trim(),
      createdAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error("Send message error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
