import { Router } from "express";
import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";
import { apiPool } from "../config/database.js";
import { authenticate, generateToken } from "../middleware/auth.js";

const router = Router();

// ─── POST /api/auth/register ────────────────────────────
router.post("/register", async (req, res) => {
  try {
    const { username, email, password, displayName } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ error: "username, email, and password are required" });
    }

    // Check if user exists
    const [existing] = await apiPool.query(
      "SELECT id FROM users WHERE username = ? OR email = ?",
      [username, email]
    );
    if (existing.length > 0) {
      return res.status(409).json({ error: "Username or email already taken" });
    }

    const id = uuidv4();
    const passwordHash = await bcrypt.hash(password, 12);
    const display = displayName || username;

    await apiPool.query(
      `INSERT INTO users (id, username, email, password_hash, display_name, avatar_url, joined_date)
       VALUES (?, ?, ?, ?, ?, ?, NOW())`,
      [id, username, email, passwordHash, display, `https://api.dicebear.com/9.x/notionists/svg?seed=${username}`]
    );

    const token = generateToken({ id, username, email });
    res.status(201).json({
      token,
      user: { id, username, email, displayName: display },
    });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ─── POST /api/auth/login ───────────────────────────────
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const [users] = await apiPool.query(
      "SELECT id, username, email, password_hash, display_name, avatar_url FROM users WHERE email = ?",
      [email]
    );

    if (users.length === 0) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const user = users[0];
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const token = generateToken({ id: user.id, username: user.username, email: user.email });

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        displayName: user.display_name,
        avatarUrl: user.avatar_url,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ─── POST /api/auth/logout ──────────────────────────────
router.post("/logout", authenticate, async (req, res) => {
  // Stateless JWT — client removes the token.
  // For a blacklist, add to a token_blacklist table here.
  res.json({ message: "Logged out successfully" });
});

// ─── POST /api/auth/forgot-password ─────────────────────
router.post("/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: "Email is required" });
    }

    const [users] = await apiPool.query("SELECT id FROM users WHERE email = ?", [email]);
    if (users.length === 0) {
      // Don"t reveal if email exists — always return success
      return res.json({ message: "If that email exists, a reset link has been sent" });
    }

    const token = uuidv4() + "-" + uuidv4();
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await apiPool.query(
      "INSERT INTO password_resets (email, token, expires_at) VALUES (?, ?, ?)",
      [email, token, expiresAt]
    );

    // In production, email this link. For now return it for testing.
    res.json({
      message: "If that email exists, a reset link has been sent",
      resetToken: token, // Remove in production
    });
  } catch (err) {
    console.error("Forgot password error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ─── POST /api/auth/reset-password ──────────────────────
router.post("/reset-password", async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) {
      return res.status(400).json({ error: "Token and new password are required" });
    }

    const [resets] = await apiPool.query(
      "SELECT email, expires_at, used FROM password_resets WHERE token = ?",
      [token]
    );

    if (resets.length === 0) {
      return res.status(400).json({ error: "Invalid or expired reset token" });
    }

    const reset = resets[0];
    if (reset.used) {
      return res.status(400).json({ error: "Token already used" });
    }
    if (new Date() > new Date(reset.expires_at)) {
      return res.status(400).json({ error: "Token expired" });
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);
    await apiPool.query("UPDATE users SET password_hash = ? WHERE email = ?", [
      passwordHash,
      reset.email,
    ]);
    await apiPool.query("UPDATE password_resets SET used = TRUE WHERE token = ?", [token]);

    res.json({ message: "Password reset successfully" });
  } catch (err) {
    console.error("Reset password error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
