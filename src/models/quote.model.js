import pool from "../config/db.js";

const SELECT_QUOTE = `
  SELECT id, full_name AS fullName, phone, email,
         product_name AS productName, note, status,
         created_at AS createdAt
  FROM quotes`;

export async function create({ fullName, phone, email, productName = "", note }) {
  const [result] = await pool.query(
    `INSERT INTO quotes (full_name, phone, email, product_name, note)
     VALUES (?, ?, ?, ?, ?)`,
    [fullName, phone, email, productName, note]
  );
  const [rows] = await pool.query(`${SELECT_QUOTE} WHERE id = ?`, [
    result.insertId,
  ]);
  return rows[0];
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
    `${SELECT_QUOTE} ${whereSql} ORDER BY id DESC`,
    params
  );
  return rows;
}

export async function updateStatus(id, status) {
  const [result] = await pool.query(
    "UPDATE quotes SET status = ? WHERE id = ?",
    [status, id]
  );
  if (result.affectedRows === 0) return undefined;
  const [rows] = await pool.query(`${SELECT_QUOTE} WHERE id = ?`, [id]);
  return rows[0];
}
