import { Router } from "express";
import * as productController from "../controllers/product.controller.js";
import * as reviewController from "../controllers/review.controller.js";
import { validate } from "../middlewares/validate.js";
import { requireAuth, requireRole } from "../middlewares/auth.js";
import {
  idParamSchema,
  productQuerySchema,
  productSchema,
} from "../validators/product.schema.js";
import { reviewSchema } from "../validators/review.schema.js";

const router = Router();
const adminOnly = [requireAuth, requireRole("admin")];

// Xem sản phẩm & đánh giá: ai cũng xem được
router.get(
  "/",
  validate(productQuerySchema, "query"),
  productController.getAll
);
router.get(
  "/:id/reviews",
  validate(idParamSchema, "params"),
  reviewController.getByProduct
);
router.post(
  "/:id/reviews",
  requireAuth,
  validate(idParamSchema, "params"),
  validate(reviewSchema),
  reviewController.createOrUpdate
);
router.get(
  "/:id",
  validate(idParamSchema, "params"),
  productController.getById
);

// Thêm, sửa, xóa sản phẩm: bắt buộc đăng nhập với quyền admin
router.post("/", ...adminOnly, validate(productSchema), productController.create);
router.put(
  "/:id",
  ...adminOnly,
  validate(idParamSchema, "params"),
  validate(productSchema),
  productController.update
);
router.delete(
  "/:id",
  ...adminOnly,
  validate(idParamSchema, "params"),
  productController.remove
);

export default router;
