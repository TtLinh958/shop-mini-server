import pool from "../config/db.js";
import { HttpError } from "../utils/HttpError.js";

export async function findByProduct(productId) {
  const [items] = await pool.query(
    `SELECT r.id, r.product_id AS productId, r.user_id AS userId,
            u.full_name AS userName, r.rating, r.comment, r.created_at AS createdAt,
            EXISTS(
              SELECT 1 FROM orders o
              JOIN order_items oi ON oi.order_id = o.id
              WHERE o.user_id = r.user_id AND oi.product_id = r.product_id AND o.status != 'cancelled'
            ) AS verifiedPurchase
     FROM reviews r
     JOIN users u ON u.id = r.user_id
     WHERE r.product_id = ?
     ORDER BY r.id DESC`,
    [productId]
  );

  const normalized = items.map((row) => ({
    ...row,
    verifiedPurchase: Boolean(row.verifiedPurchase),
  }));

  const reviewCount = normalized.length;
  const avgRating =
    reviewCount > 0
      ? Number(
          (
            normalized.reduce((sum, r) => sum + Number(r.rating), 0) /
            reviewCount
          ).toFixed(1)
        )
      : 0;

  return { items: normalized, avgRating, reviewCount };
}

export async function findById(id) {
  const [rows] = await pool.query(
    `SELECT id, product_id AS productId, user_id AS userId, rating, comment, created_at AS createdAt
     FROM reviews WHERE id = ?`,
    [id]
  );
  return rows[0];
}

export async function upsert({ productId, userId, rating, comment }) {
  const [prods] = await pool.query("SELECT id FROM products WHERE id = ?", [
    productId,
  ]);
  if (!prods[0]) {
    throw new HttpError(404, "Không tìm thấy sản phẩm");
  }

  await pool.query(
    `INSERT INTO reviews (product_id, user_id, rating, comment)
     VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE rating = VALUES(rating), comment = VALUES(comment), created_at = CURRENT_TIMESTAMP`,
    [productId, userId, rating, comment]
  );

  return findByProduct(productId);
}

export async function remove(id) {
  const [result] = await pool.query("DELETE FROM reviews WHERE id = ?", [id]);
  return result.affectedRows > 0;
}
