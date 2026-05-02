import { Router } from "express";
import multer from "multer";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import fs from "fs";
import { filesPool } from "../config/database.js";
import { authenticate } from "../middleware/auth.js";

const UPLOAD_DIR = process.env.UPLOAD_DIR || "/var/www/zooder/uploads";
const MAX_SIZE = parseInt(process.env.MAX_FILE_SIZE || "25165824"); // 24MB

// Ensure upload subdirs exist
["images", "pdfs", "videos", "avatars", "banners"].forEach((d) => {
  const p = path.join(UPLOAD_DIR, d);
  if (!fs.existsSync(p)) fs.mkdirSync(p, { recursive: true });
});

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let category = "other";
    if (file.mimetype.startsWith("image/")) category = "images";
    else if (file.mimetype === "application/pdf") category = "pdfs";
    else if (file.mimetype.startsWith("video/")) category = "videos";
    cb(null, path.join(UPLOAD_DIR, category));
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${uuidv4()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_SIZE },
  fileFilter: (req, file, cb) => {
    const allowed = [
      "image/jpeg", "image/png", "image/gif", "image/webp", "image/svg+xml",
      "application/pdf",
      "video/mp4", "video/webm", "video/quicktime",
    ];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`File type ${file.mimetype} not allowed`));
    }
  },
});

const router = Router();

// ─── POST /api/files/upload ──────────────────────────────
router.post("/upload", authenticate, (req, res) => {
  upload.single("file")(req, res, async (err) => {
    if (err) {
      if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
        return res.status(413).json({ error: "File too large. Max 24MB" });
      }
      return res.status(400).json({ error: err.message });
    }

    if (!req.file) {
      return res.status(400).json({ error: "No file provided" });
    }

    try {
      const file = req.file;
      let category = "other";
      if (file.mimetype.startsWith("image/")) category = "image";
      else if (file.mimetype === "application/pdf") category = "pdf";
      else if (file.mimetype.startsWith("video/")) category = "video";

      const [result] = await filesPool.query(
        `INSERT INTO file_metadata (filename, original_name, mime_type, size_bytes, storage_path, category, uploaded_by)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [file.filename, file.originalname, file.mimetype, file.size, file.path, category, req.user.userId]
      );

      res.status(201).json({
        id: result.insertId,
        filename: file.filename,
        originalName: file.originalname,
        mimeType: file.mimetype,
        sizeBytes: file.size,
        category,
        url: `/uploads/${category === "image" ? "images" : category === "pdf" ? "pdfs" : category === "video" ? "videos" : "other"}/${file.filename}`,
      });
    } catch (dbErr) {
      console.error("File metadata insert error:", dbErr);
      res.status(500).json({ error: "Failed to save file metadata" });
    }
  });
});

// ─── GET /api/files ──────────────────────────────────────
router.get("/", authenticate, async (req, res) => {
  try {
    const [rows] = await filesPool.query(
      "SELECT * FROM file_metadata ORDER BY created_at DESC LIMIT 50"
    );
    res.json(rows);
  } catch (err) {
    console.error("Get files error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
