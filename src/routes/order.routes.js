import { Router } from "express";
import * as orderController from "../controllers/order.controller.js";
import { validate } from "../middlewares/validate.js";
import { requireAuth, requireRole } from "../middlewares/auth.js";
import {
  orderQuerySchema,
  orderSchema,
  updateOrderStatusSchema,
} from "../validators/order.schema.js";
import { idParamSchema } from "../validators/product.schema.js";

const router = Router();

// Mọi route đơn hàng đều bắt buộc đăng nhập
router.use(requireAuth);

// Admin xem toàn bộ đơn hàng
router.get(
  "/",
  requireRole("admin"),
  validate(orderQuerySchema, "query"),
  orderController.getAll
);

// Khách đã đăng nhập đặt hàng
router.post("/", validate(orderSchema), orderController.create);

// Khách xem đơn của chính mình (PHẢI khai báo trước /:id)
router.get("/my", orderController.getMine);

// Xem chi tiết 1 đơn (chủ đơn hoặc admin)
router.get("/:id", validate(idParamSchema, "params"), orderController.getById);

// Khách tự hủy đơn của chính mình khi còn pending
router.patch(
  "/:id/cancel",
  validate(idParamSchema, "params"),
  orderController.cancelMine
);

// Admin đổi trạng thái đơn hàng
router.patch(
  "/:id/status",
  requireRole("admin"),
  validate(idParamSchema, "params"),
  validate(updateOrderStatusSchema),
  orderController.updateStatus
);

export default router;
