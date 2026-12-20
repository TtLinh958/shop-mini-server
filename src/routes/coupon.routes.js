import { Router } from "express";
import * as couponController from "../controllers/coupon.controller.js";
import { validate } from "../middlewares/validate.js";
import { requireAuth, requireRole } from "../middlewares/auth.js";
import { checkCouponSchema, couponSchema } from "../validators/coupon.schema.js";
import { idParamSchema } from "../validators/product.schema.js";

const router = Router();
const adminOnly = [requireAuth, requireRole("admin")];

// Công khai cho khách xem các mã đang hoạt động & kiểm tra mã ở Checkout
router.get("/public", couponController.getPublic);
router.post("/check", validate(checkCouponSchema), couponController.check);

// Chỉ admin quản lý danh sách voucher
router.get("/", ...adminOnly, couponController.getAll);
router.post("/", ...adminOnly, validate(couponSchema), couponController.create);
router.patch(
  "/:id/toggle",
  ...adminOnly,
  validate(idParamSchema, "params"),
  couponController.toggle
);
router.delete(
  "/:id",
  ...adminOnly,
  validate(idParamSchema, "params"),
  couponController.remove
);

export default router;
