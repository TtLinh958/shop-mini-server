import pool from "../config/db.js";
import { HttpError } from "../utils/HttpError.js";

const SELECT_COUPON = `
  SELECT id, code, discount_type AS discountType, discount_value AS discountValue,
         min_order AS minOrder, max_discount AS maxDiscount,
         usage_limit AS usageLimit, used_count AS usedCount,
         expires_at AS expiresAt, active, created_at AS createdAt
  FROM coupons`;

function normalizeCoupon(row) {
  if (!row) return undefined;
  return {
    ...row,
    active: Boolean(row.active),
  };
}

export function computeDiscount(coupon, subtotal) {
  if (!coupon) {
    throw new HttpError(400, "Mã giảm giá không tồn tại");
  }
  if (!coupon.active) {
    throw new HttpError(400, "Mã giảm giá hiện đã tạm ngưng");
  }
  if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < Date.now()) {
    throw new HttpError(400, "Mã giảm giá đã hết hạn sử dụng");
  }
  if (coupon.usedCount >= coupon.usageLimit) {
    throw new HttpError(400, "Mã giảm giá đã hết lượt sử dụng");
  }
  if (subtotal < coupon.minOrder) {
    throw new HttpError(
      400,
      `Đơn hàng tối thiểu ${Number(coupon.minOrder).toLocaleString("vi-VN")} đ để dùng mã này`
    );
  }

  let discountAmount = 0;
  if (coupon.discountType === "percent") {
    discountAmount = Math.floor((subtotal * coupon.discountValue) / 100);
    if (coupon.maxDiscount && discountAmount > coupon.maxDiscount) {
      discountAmount = coupon.maxDiscount;
    }
  } else {
    discountAmount = coupon.discountValue;
  }

  if (discountAmount > subtotal) discountAmount = subtotal;
  return discountAmount;
}

export async function findByCode(code) {
  const [rows] = await pool.query(`${SELECT_COUPON} WHERE code = ?`, [code]);
  return normalizeCoupon(rows[0]);
}

export async function findPublic() {
  const [rows] = await pool.query(
    `${SELECT_COUPON}
     WHERE active = 1
       AND used_count < usage_limit
       AND (expires_at IS NULL OR expires_at > NOW())
     ORDER BY id DESC`
  );
  return rows.map(normalizeCoupon);
}

export async function findAll() {
  const [rows] = await pool.query(`${SELECT_COUPON} ORDER BY id DESC`);
  return rows.map(normalizeCoupon);
}

export async function create(data) {
  const [result] = await pool.query(
    `INSERT INTO coupons (code, discount_type, discount_value, min_order, max_discount, usage_limit, expires_at, active)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.code,
      data.discountType,
      data.discountValue,
      data.minOrder,
      data.maxDiscount,
      data.usageLimit,
      data.expiresAt,
      data.active ? 1 : 0,
    ]
  );
  const [rows] = await pool.query(`${SELECT_COUPON} WHERE id = ?`, [
    result.insertId,
  ]);
  return normalizeCoupon(rows[0]);
}

export async function toggleActive(id) {
  const [result] = await pool.query(
    "UPDATE coupons SET active = IF(active = 1, 0, 1) WHERE id = ?",
    [id]
  );
  if (result.affectedRows === 0) return undefined;
  const [rows] = await pool.query(`${SELECT_COUPON} WHERE id = ?`, [id]);
  return normalizeCoupon(rows[0]);
}

export async function remove(id) {
  const [result] = await pool.query("DELETE FROM coupons WHERE id = ?", [id]);
  return result.affectedRows > 0;
}
