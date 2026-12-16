import pool from "../config/db.js";
import { HttpError } from "../utils/HttpError.js";

// Tạo đơn hàng trong một TRANSACTION: hoặc tất cả thành công, hoặc không có gì thay đổi
export async function create({
  customerName,
  phone,
  address,
  items,
  userId = null,
}) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    let total = 0;
    const lines = [];

    for (const { productId, quantity } of items) {
      // FOR UPDATE: khóa dòng sản phẩm cho tới khi commit, tránh hai người mua cùng lúc
      const [rows] = await conn.query(
        "SELECT id, name, price, stock FROM products WHERE id = ? FOR UPDATE",
        [productId]
      );
      const product = rows[0];
      if (!product) {
        throw new HttpError(400, `Sản phẩm #${productId} không tồn tại`);
      }
      if (product.stock < quantity) {
        throw new HttpError(
          409,
          `"${product.name}" chỉ còn ${product.stock} sản phẩm`
        );
      }
      // Giá lấy trực tiếp từ CSDL, không tin giá client gửi lên
      total += product.price * quantity;
      lines.push({ ...product, quantity });
    }

    const [result] = await conn.query(
      `INSERT INTO orders (user_id, customer_name, phone, address, total)
       VALUES (?, ?, ?, ?, ?)`,
      [userId, customerName, phone, address, total]
    );
    const orderId = result.insertId;

    for (const line of lines) {
      await conn.query(
        "INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES (?, ?, ?, ?)",
        [orderId, line.id, line.quantity, line.price]
      );
      await conn.query(
        "UPDATE products SET stock = stock - ? WHERE id = ?",
        [line.quantity, line.id]
      );
    }

    await conn.commit();
    return findById(orderId);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function findById(id) {
  const [orders] = await pool.query(
    `SELECT id, user_id AS userId, customer_name AS customerName, phone, address,
            total, status, created_at AS createdAt
     FROM orders WHERE id = ?`,
    [id]
  );
  const order = orders[0];
  if (!order) return undefined;

  const [items] = await pool.query(
    `SELECT oi.product_id AS productId, p.name, oi.quantity, oi.unit_price AS unitPrice
     FROM order_items oi JOIN products p ON p.id = oi.product_id
     WHERE oi.order_id = ?`,
    [id]
  );
  return { ...order, items };
}
// BTVN 1: Lấy danh sách đơn hàng (có thể lọc theo status)
export async function findAll({ status } = {}) {
  const where = [];
  const params = [];

  if (status) {
    where.push("status = ?");
    params.push(status);
  }

  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const [rows] = await pool.query(
    `SELECT id, user_id AS userId, customer_name AS customerName, phone, address,
            total, status, created_at AS createdAt
     FROM orders ${whereSql}
     ORDER BY id DESC`,
    params
  );
  return rows;
}

// BTVN 2 & 3: Đổi trạng thái đơn; nếu chuyển sang cancelled thì cộng lại tồn kho trong TRANSACTION
export async function updateStatus(id, status) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // Khóa dòng đơn hàng hiện tại để kiểm tra trạng thái cũ
    const [orders] = await conn.query(
      "SELECT id, status FROM orders WHERE id = ? FOR UPDATE",
      [id]
    );
    const order = orders[0];
    if (!order) {
      throw new HttpError(404, "Không tìm thấy đơn hàng");
    }

    // Chặn đổi trạng thái nếu đơn đã bị hủy trước đó (tránh hoàn tồn kho 2 lần)
    if (order.status === "cancelled") {
      throw new HttpError(409, "Đơn hàng đã bị hủy, không thể đổi trạng thái");
    }

    await conn.query("UPDATE orders SET status = ? WHERE id = ?", [status, id]);

    // Nếu chuyển sang cancelled → cộng lại tồn kho cho từng sản phẩm trong đơn
    if (status === "cancelled") {
      const [items] = await conn.query(
        "SELECT product_id AS productId, quantity FROM order_items WHERE order_id = ?",
        [id]
      );
      for (const item of items) {
        await conn.query(
          "UPDATE products SET stock = stock + ? WHERE id = ?",
          [item.quantity, item.productId]
        );
      }
    }

    await conn.commit();
    return findById(id);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}
// Lấy danh sách đơn hàng của chính người dùng đang đăng nhập
export async function findByUser(userId) {
  const [rows] = await pool.query(
    `SELECT id, total, status, created_at AS createdAt
     FROM orders WHERE user_id = ? ORDER BY id DESC`,
    [userId]
  );
  return rows;
}