import { z } from "zod";

const VN_NAME_REGEX = /^[\p{L}\s]{2,100}$/u;
const VN_PHONE_REGEX = /^(03|05|07|08|09)\d{8}$/;

export const QUOTE_STATUSES = ["new", "contacted", "done"];

export const quoteSchema = z.object({
  fullName: z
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
  email: z.string().trim().toLowerCase().pipe(z.email("Email không hợp lệ")),
  productName: z.string().trim().max(200).default(""),
  note: z
    .string()
    .trim()
    .min(10, "Vui lòng mô tả nhu cầu chi tiết hơn (tối thiểu 10 ký tự)")
    .max(1000),
});

export const quoteQuerySchema = z.object({
  status: z.enum(QUOTE_STATUSES).optional(),
});

export const updateQuoteStatusSchema = z.object({
  status: z.enum(QUOTE_STATUSES),
});
