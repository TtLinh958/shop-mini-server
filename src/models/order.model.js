import pool from "../config/db.js";
import { HttpError } from "../utils/HttpError.js";
import { computeDiscount } from "./coupon.model.js";

// Tạo đơn hàng trong một TRANSACTION: kiểm kho, tính giảm giá voucher, trừ kho, tăng lượt dùng voucher
export async function create({
  customerName,
  phone,
  address,
  couponCode,
  items,
  userId = null,
}) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    let subtotal = 0;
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
      subtotal += product.price * quantity;
      lines.push({ ...product, quantity });
    }

    // Kiểm tra và áp dụng mã giảm giá (nếu có) trong cùng Transaction
    let appliedCode = null;
    let discountAmount = 0;
    if (couponCode) {
      const [cRows] = await conn.query(
        `SELECT id, code, discount_type AS discountType, discount_value AS discountValue,
                min_order AS minOrder, max_discount AS maxDiscount,
                usage_limit AS usageLimit, used_count AS usedCount,
                expires_at AS expiresAt, active
         FROM coupons WHERE code = ? FOR UPDATE`,
        [couponCode]
      );
      const coupon = cRows[0]
        ? { ...cRows[0], active: Boolean(cRows[0].active) }
        : undefined;
      discountAmount = computeDiscount(coupon, subtotal);
      appliedCode = coupon.code;

      await conn.query(
        "UPDATE coupons SET used_count = used_count + 1 WHERE id = ?",
        [coupon.id]
      );
    }

    const total = Math.max(0, subtotal - discountAmount);

    const [result] = await conn.query(
      `INSERT INTO orders (user_id, customer_name, phone, address, coupon_code, discount_amount, total)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [userId, customerName, phone, address, appliedCode, discountAmount, total]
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
            coupon_code AS couponCode, discount_amount AS discountAmount,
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
            coupon_code AS couponCode, discount_amount AS discountAmount,
            total, status, created_at AS createdAt
     FROM orders ${whereSql}
     ORDER BY id DESC`,
    params
  );
  return rows;
}

// Đổi trạng thái đơn (Admin); nếu chuyển sang cancelled thì hoàn tồn kho + hoàn lượt voucher trong TRANSACTION
export async function updateStatus(id, status) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [orders] = await conn.query(
      "SELECT id, status, coupon_code AS couponCode FROM orders WHERE id = ? FOR UPDATE",
      [id]
    );
    const order = orders[0];
    if (!order) {
      throw new HttpError(404, "Không tìm thấy đơn hàng");
    }

    if (order.status === "cancelled") {
      throw new HttpError(409, "Đơn hàng đã bị hủy, không thể đổi trạng thái");
    }

    await conn.query("UPDATE orders SET status = ? WHERE id = ?", [status, id]);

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
      if (order.couponCode) {
        await conn.query(
          "UPDATE coupons SET used_count = GREATEST(used_count - 1, 0) WHERE code = ?",
          [order.couponCode]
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

// Khách tự hủy đơn của chính mình khi còn ở trạng thái pending (hoàn tồn kho trong TRANSACTION)
export async function cancelByUser(id, userId) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [orders] = await conn.query(
      "SELECT id, user_id AS userId, status, coupon_code AS couponCode FROM orders WHERE id = ? FOR UPDATE",
      [id]
    );
    const order = orders[0];
    if (!order || order.userId !== userId) {
      throw new HttpError(404, "Không tìm thấy đơn hàng");
    }

    if (order.status !== "pending") {
      throw new HttpError(
        409,
        "Chỉ có thể hủy đơn khi đang ở trạng thái chờ xác nhận"
      );
    }

    await conn.query("UPDATE orders SET status = 'cancelled' WHERE id = ?", [id]);

    const [items] = await conn.query(
      "SELECT product_id AS productId, quantity FROM order_items WHERE order_id = ?",
      [id]
    );
    for (const item of items) {
      await conn.query("UPDATE products SET stock = stock + ? WHERE id = ?", [
        item.quantity,
        item.productId,
      ]);
    }
    if (order.couponCode) {
      await conn.query(
        "UPDATE coupons SET used_count = GREATEST(used_count - 1, 0) WHERE code = ?",
        [order.couponCode]
      );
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

export async function findByUser(userId) {
  const [rows] = await pool.query(
    `SELECT id, coupon_code AS couponCode, discount_amount AS discountAmount,
            total, status, created_at AS createdAt
     FROM orders WHERE user_id = ? ORDER BY id DESC`,
    [userId]
  );
  return rows;
}
