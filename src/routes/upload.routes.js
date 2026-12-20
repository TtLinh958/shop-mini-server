import { Router } from "express";
import express from "express";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { requireAuth, requireRole } from "../middlewares/auth.js";
import { HttpError } from "../utils/HttpError.js";

const router = Router();

const ALLOWED_MIME = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

function hasValidImageMagicBytes(buf, ext) {
  if (!Buffer.isBuffer(buf) || buf.length < 12) return false;
  if (ext === "jpg") return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  if (ext === "png")
    return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  if (ext === "gif")
    return buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x38;
  if (ext === "webp")
    return (
      buf.toString("ascii", 0, 4) === "RIFF" &&
      buf.toString("ascii", 8, 12) === "WEBP"
    );
  return false;
}

// POST /api/upload (chỉ admin): nhận file ảnh nhị phân tối đa 2MB, kiểm tra chữ ký ảnh và lưu vào /uploads
router.post(
  "/",
  requireAuth,
  requireRole("admin"),
  express.raw({ type: Object.keys(ALLOWED_MIME), limit: "2mb" }),
  async (req, res) => {
    const contentType = (req.headers["content-type"] || "").split(";")[0].trim();
    const ext = ALLOWED_MIME[contentType];
    if (!ext) {
      throw new HttpError(
        400,
        "Chỉ chấp nhận tệp ảnh JPG, PNG, WEBP hoặc GIF (tối đa 2MB)"
      );
    }

    if (!hasValidImageMagicBytes(req.body, ext)) {
      throw new HttpError(400, "Tệp tải lên không phải ảnh hợp lệ");
    }

    const uploadDir = path.resolve("uploads");
    await fs.mkdir(uploadDir, { recursive: true });

    const filename = `product-${Date.now()}-${crypto.randomBytes(4).toString("hex")}.${ext}`;
    await fs.writeFile(path.join(uploadDir, filename), req.body);

    const url = `${req.protocol}://${req.get("host")}/uploads/${filename}`;
    res.status(201).json({ url, filename });
  }
);

export default router;
