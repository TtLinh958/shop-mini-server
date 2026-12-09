import express from "express";
import cors from "cors";
import productRoutes from "./routes/product.routes.js";
import { getCategories } from "./controllers/product.controller.js";

const app = express();

// Middleware dùng chung
app.use(cors()); // cho phép front-end ở cổng khác gọi API
app.use(express.json()); // đọc body JSON vào req.body

// Kiểm tra server còn sống
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// Bài tập 2: Danh sách danh mục không trùng
app.get("/api/categories", getCategories);

// Nhóm route sản phẩm
app.use("/api/products", productRoutes);

// Không khớp route nào: 404
app.use((req, res) => {
  res.status(404).json({
    message: `Không tìm thấy ${req.method} ${req.originalUrl}`,
  });
});

export default app;