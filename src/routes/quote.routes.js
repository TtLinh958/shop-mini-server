import { Router } from "express";
import * as quoteController from "../controllers/quote.controller.js";
import { validate } from "../middlewares/validate.js";
import { requireAuth, requireRole } from "../middlewares/auth.js";
import {
  quoteQuerySchema,
  quoteSchema,
  updateQuoteStatusSchema,
} from "../validators/quote.schema.js";
import { idParamSchema } from "../validators/product.schema.js";

const router = Router();
const adminOnly = [requireAuth, requireRole("admin")];

// Khách gửi yêu cầu nhận báo giá (có validate chặt bằng Zod)
router.post("/", validate(quoteSchema), quoteController.create);

// Admin xem danh sách và cập nhật trạng thái báo giá
router.get(
  "/",
  ...adminOnly,
  validate(quoteQuerySchema, "query"),
  quoteController.getAll
);
router.patch(
  "/:id/status",
  ...adminOnly,
  validate(idParamSchema, "params"),
  validate(updateQuoteStatusSchema),
  quoteController.updateStatus
);

export default router;
