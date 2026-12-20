import { Router } from "express";
import * as reviewController from "../controllers/review.controller.js";
import { requireAuth } from "../middlewares/auth.js";
import { validate } from "../middlewares/validate.js";
import { idParamSchema } from "../validators/product.schema.js";

const router = Router();

router.delete(
  "/:id",
  requireAuth,
  validate(idParamSchema, "params"),
  reviewController.remove
);

export default router;
