import { z } from "zod";

export const couponSchema = z
  .object({
    code: z
      .string()
      .trim()
      .toUpperCase()
      .min(3, "Mã giảm giá tối thiểu 3 ký tự")
      .max(30, "Mã giảm giá tối đa 30 ký tự")
      .regex(/^[A-Z0-9_-]+$/, "Mã giảm giá chỉ gồm chữ in hoa, số, - hoặc _"),
    discountType: z.enum(["percent", "fixed"]),
    discountValue: z.coerce
      .number()
      .int()
      .positive("Giá trị giảm phải lớn hơn 0"),
    minOrder: z.coerce.number().int().min(0, "Đơn tối thiểu không được âm").default(0),
    maxDiscount: z
      .union([z.coerce.number().int().positive(), z.literal(""), z.null()])
      .optional()
      .transform((v) => (v === "" || v === undefined ? null : v)),
    usageLimit: z.coerce.number().int().min(1, "Số lượt tối thiểu là 1").default(100),
    expiresAt: z
      .string()
      .trim()
      .optional()
      .nullable()
      .transform((v) => (v ? v : null)),
    active: z.boolean().default(true),
  })
  .refine(
    (d) => !(d.discountType === "percent" && d.discountValue > 90),
    {
      message: "Giảm theo phần trăm tối đa 90%",
      path: ["discountValue"],
    }
  );

export const checkCouponSchema = z.object({
  code: z.string().trim().toUpperCase().min(1, "Vui lòng nhập mã giảm giá"),
  subtotal: z.coerce.number().int().min(0),
});
