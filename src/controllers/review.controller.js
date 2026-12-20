import * as Review from "../models/review.model.js";
import { HttpError } from "../utils/HttpError.js";

export async function getByProduct(req, res) {
  res.json(await Review.findByProduct(req.valid.params.id));
}

export async function createOrUpdate(req, res) {
  const result = await Review.upsert({
    productId: req.valid.params.id,
    userId: req.user.id,
    rating: req.valid.body.rating,
    comment: req.valid.body.comment,
  });
  res.status(201).json(result);
}

export async function remove(req, res) {
  const review = await Review.findById(req.valid.params.id);
  if (!review) throw new HttpError(404, "Không tìm thấy đánh giá");

  if (review.userId !== req.user.id && req.user.role !== "admin") {
    throw new HttpError(403, "Bạn không có quyền xóa đánh giá này");
  }

  await Review.remove(review.id);
  res.status(204).end();
}
