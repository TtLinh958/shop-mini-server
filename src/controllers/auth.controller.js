import bcrypt from "bcryptjs";
import * as User from "../models/user.model.js";
import { signToken } from "../utils/token.js";
import { HttpError } from "../utils/HttpError.js";

const SALT_ROUNDS = 10;

export async function register(req, res) {
  const { fullName, email, password } = req.valid.body;

  if (await User.findByEmail(email)) {
    throw new HttpError(409, "Email đã được đăng ký");
  }

  // Băm mật khẩu trước khi lưu: CSDL bị lộ cũng không đọc được mật khẩu gốc
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await User.create({ fullName, email, passwordHash });

  res.status(201).json({ user, token: signToken(user) });
}

export async function login(req, res) {
  const { email, password } = req.valid.body;
  const found = await User.findByEmail(email);

  // Dùng cùng một thông báo cho cả "sai email" và "sai mật khẩu" để không lộ tài khoản
  const ok = found && (await bcrypt.compare(password, found.passwordHash));
  if (!ok) throw new HttpError(401, "Email hoặc mật khẩu không đúng");

  const { passwordHash: _omit, ...user } = found;
  res.json({ user, token: signToken(user) });
}

export async function me(req, res) {
  res.json(req.user);
}

export async function updateProfile(req, res) {
  const updated = await User.updateFullName(req.user.id, req.valid.body.fullName);
  res.json(updated);
}

export async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.valid.body;
  const record = await User.findPasswordById(req.user.id);
  if (!record) throw new HttpError(404, "Tài khoản không tồn tại");

  const match = await bcrypt.compare(currentPassword, record.passwordHash);
  if (!match) {
    throw new HttpError(400, "Mật khẩu hiện tại không đúng");
  }

  if (currentPassword === newPassword) {
    throw new HttpError(400, "Mật khẩu mới phải khác mật khẩu hiện tại");
  }

  const newHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
  await User.updatePassword(req.user.id, newHash);
  res.json({ message: "Đổi mật khẩu thành công" });
}
