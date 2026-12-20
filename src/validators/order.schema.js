import { z } from "zod";

const VN_NAME_REGEX = /^[\p{L}\s]{2,100}$/u;
const VN_PHONE_REGEX = /^(03|05|07|08|09)\d{8}$/;

export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "shipping",
  "done",
  "cancelled",
];

export const orderSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(2, "Họ tên tối thiểu 2 ký tự")
    .max(100)
    .regex(VN_NAME_REGEX, "Họ tên chỉ được chứa chữ cái và khoảng trắng"),
  phone: z
    .string()
    .trim()
    .regex(
      VN_PHONE_REGEX,
      "Số điện thoại Việt Nam phải gồm 10 số (đầu 03, 05, 07, 08 hoặc 09)"
    ),
  address: z
    .string()
    .trim()
    .min(10, "Địa chỉ giao hàng quá ngắn (tối thiểu 10 ký tự, ghi rõ số nhà/đường/quận)")
    .max(255),
  couponCode: z
    .string()
    .trim()
    .toUpperCase()
    .max(50)
    .optional()
    .transform((v) => (v ? v : undefined)),
  items: z
    .array(
      z.object({
        productId: z.coerce.number().int().positive(),
        quantity: z.coerce
          .number()
          .int()
          .min(1, "Số lượng tối thiểu là 1")
          .max(99),
      })
    )
    .min(1, "Giỏ hàng đang trống"),
});

export const orderQuerySchema = z.object({
  status: z.enum(ORDER_STATUSES).optional(),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(ORDER_STATUSES),
});
