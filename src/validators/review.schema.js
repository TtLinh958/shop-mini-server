import { z } from "zod";

export const reviewSchema = z.object({
  rating: z.coerce
    .number()
    .int()
    .min(1, "Đánh giá tối thiểu 1 sao")
    .max(5, "Đánh giá tối đa 5 sao"),
  comment: z
    .string()
    .trim()
    .min(5, "Nội dung đánh giá tối thiểu 5 ký tự")
    .max(1000, "Nội dung đánh giá tối đa 1000 ký tự"),
});
