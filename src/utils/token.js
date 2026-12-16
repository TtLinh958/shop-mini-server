import jwt from "jsonwebtoken";

// Token chỉ chứa sub (id người dùng) và role — tuyệt đối không đưa mật khẩu vào
export function signToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "1d",
  });
}

export function verifyToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET);
}