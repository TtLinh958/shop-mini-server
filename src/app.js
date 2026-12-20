import express from "express";
import cors from "cors";
import helmet from "helmet";
import { z } from "zod";
import authRoutes from "./routes/auth.routes.js";
import productRoutes from "./routes/product.routes.js";
import categoryRoutes from "./routes/category.routes.js";
import orderRoutes from "./routes/order.routes.js";
import quoteRoutes from "./routes/quote.routes.js";
import reviewRoutes from "./routes/review.routes.js";
import couponRoutes from "./routes/coupon.routes.js";
import uploadRoutes from "./routes/upload.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import { errorHandler, notFound } from "./middlewares/errorHandler.js";

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error("Thiếu JWT_SECRET trong .env (cần ít nhất 32 ký tự)");
}

// Thông báo lỗi kiểm tra dữ liệu bằng tiếng Việt
z.config(z.locales.vi());

const app = express();

// Cho phép front-end ở cổng 5173 hiển thị ảnh từ /uploads (cross-origin)
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json({ limit: "100kb" }));

// Phục vụ tệp ảnh sản phẩm đã tải lên
app.use("/uploads", express.static("uploads"));

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/quotes", quoteRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/coupons", couponRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/admin", adminRoutes);

app.use(notFound); // luôn đặt sau tất cả route
app.use(errorHandler); // luôn đặt cuối cùng

export default app;
