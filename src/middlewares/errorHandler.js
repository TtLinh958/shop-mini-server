export function notFound(req, res) {
  res
    .status(404)
    .json({ message: `Không tìm thấy ${req.method} ${req.originalUrl}` });
}

// Middleware lỗi bắt buộc có đủ 4 tham số (err, req, res, next).
// Express 5 tự động chuyển mọi lỗi của hàm async tới đây.
export function errorHandler(err, req, res, next) {
  if (err.type === "entity.too.large") {
    return res.status(400).json({
      message: "Dữ liệu hoặc ảnh tải lên vượt quá dung lượng cho phép",
    });
  }
  if (err.code === "ER_NO_REFERENCED_ROW_2") {
    return res.status(400).json({
      message: "Dữ liệu tham chiếu không tồn tại (ví dụ: sai categoryId)",
    });
  }
  if (err.code === "ER_ROW_IS_REFERENCED_2") {
    return res.status(409).json({
      message: "Không xóa được vì dữ liệu đang được sử dụng (ví dụ: đã có đơn hàng)",
    });
  }
  if (err.code === "ER_DUP_ENTRY") {
    return res.status(409).json({ message: "Dữ liệu bị trùng" });
  }

  const status = err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({
    message: status === 500 ? "Lỗi máy chủ, vui lòng thử lại sau" : err.message,
  });
}
