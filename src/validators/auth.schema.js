import { z } from "zod";

const VN_NAME_REGEX = /^[\p{L}\s]{2,100}$/u;

export const registerSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Họ tên tối thiểu 2 ký tự")
    .max(100, "Họ tên tối đa 100 ký tự")
    .regex(VN_NAME_REGEX, "Họ tên chỉ được chứa chữ cái và khoảng trắng"),
  email: z.string().trim().toLowerCase().pipe(z.email("Email không hợp lệ")),
  password: z
    .string()
    .min(8, "Mật khẩu tối thiểu 8 ký tự")
    .regex(/[A-Za-z]/, "Mật khẩu phải có ít nhất 1 chữ cái")
    .regex(/\d/, "Mật khẩu phải có ít nhất 1 chữ số"),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Email không hợp lệ")),
  password: z.string().min(1, "Vui lòng nhập mật khẩu"),
});

export const updateProfileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Họ tên tối thiểu 2 ký tự")
    .max(100, "Họ tên tối đa 100 ký tự")
    .regex(VN_NAME_REGEX, "Họ tên chỉ được chứa chữ cái và khoảng trắng"),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Vui lòng nhập mật khẩu hiện tại"),
  newPassword: z
    .string()
    .min(8, "Mật khẩu mới tối thiểu 8 ký tự")
    .regex(/[A-Za-z]/, "Mật khẩu mới phải có ít nhất 1 chữ cái")
    .regex(/\d/, "Mật khẩu mới phải có ít nhất 1 chữ số"),
});
