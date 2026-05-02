import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";

import authRoutes from "./routes/auth.js";
import tweetRoutes from "./routes/tweets.js";
import userRoutes from "./routes/users.js";
import fileRoutes from "./routes/files.js";
import exploreRoutes from "./routes/explore.js";
import bookmarkRoutes from "./routes/bookmarks.js";
import notificationRoutes from "./routes/notifications.js";
import conversationRoutes from "./routes/conversations.js";

dotenv.config();

const app = express();
const PORT = parseInt(process.env.PORT || "4000");

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true,
}));
app.use(express.json({ limit: "5mb" }));

// Serve uploaded files statically
app.use("/uploads", express.static(process.env.UPLOAD_DIR || "/var/www/zooder/uploads"));

// ─── Routes ──────────────────────────────────────────────
app.use("/api/auth", authRoutes);
app.use("/api/tweets", tweetRoutes);
app.use("/api/users", userRoutes);
app.use("/api/files", fileRoutes);
app.use("/api/explore", exploreRoutes);
app.use("/api/bookmarks", bookmarkRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/conversations", conversationRoutes);

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Error handler
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`🐾 Zooder API running on port ${PORT}`);
});
