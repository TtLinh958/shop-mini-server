import pool from "../config/db.js";

export async function getStats(req, res) {
  const [[orderStats]] = await pool.query(`
    SELECT
      COUNT(*) AS totalOrders,
      SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pendingOrders,
      COALESCE(SUM(CASE WHEN status != 'cancelled' THEN total ELSE 0 END), 0) AS totalRevenue
    FROM orders
  `);

  const [[productStats]] = await pool.query(`
    SELECT
      COUNT(*) AS totalProducts,
      SUM(CASE WHEN stock = 0 THEN 1 ELSE 0 END) AS outOfStockCount,
      SUM(CASE WHEN stock > 0 AND stock <= 5 THEN 1 ELSE 0 END) AS lowStockCount
    FROM products
  `);

  const [[quoteStats]] = await pool.query(`
    SELECT
      COUNT(*) AS totalQuotes,
      SUM(CASE WHEN status = 'new' THEN 1 ELSE 0 END) AS newQuotesCount
    FROM quotes
  `);

  const [[userStats]] = await pool.query(`
    SELECT COUNT(*) AS totalUsers FROM users
  `);

  // Doanh thu theo từng danh mục (chỉ tính các đơn không bị hủy)
  const [revenueByCategory] = await pool.query(`
    SELECT
      c.id,
      c.name,
      COALESCE(SUM(CASE WHEN o.id IS NOT NULL THEN oi.quantity * oi.unit_price ELSE 0 END), 0) AS revenue,
      COALESCE(SUM(CASE WHEN o.id IS NOT NULL THEN oi.quantity ELSE 0 END), 0) AS soldQty
    FROM categories c
    LEFT JOIN products p ON p.category_id = c.id
    LEFT JOIN order_items oi ON oi.product_id = p.id
    LEFT JOIN orders o ON o.id = oi.order_id AND o.status != 'cancelled'
    GROUP BY c.id, c.name
    ORDER BY revenue DESC, c.id ASC
  `);

  // Top 5 sản phẩm bán chạy nhất
  const [topProducts] = await pool.query(`
    SELECT
      p.id,
      p.name,
      p.image_url AS image,
      p.price,
      p.stock,
      SUM(oi.quantity) AS soldQty,
      SUM(oi.quantity * oi.unit_price) AS revenue
    FROM order_items oi
    JOIN orders o ON o.id = oi.order_id AND o.status != 'cancelled'
    JOIN products p ON p.id = oi.product_id
    GROUP BY p.id, p.name, p.image_url, p.price, p.stock
    ORDER BY soldQty DESC, revenue DESC
    LIMIT 5
  `);

  // Doanh thu 7 ngày gần nhất
  const [revenueByDay] = await pool.query(`
    SELECT
      DATE_FORMAT(created_at, '%d/%m') AS day,
      DATE(created_at) AS rawDate,
      COUNT(*) AS orderCount,
      COALESCE(SUM(total), 0) AS revenue
    FROM orders
    WHERE status != 'cancelled'
      AND created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
    GROUP BY DATE(created_at), DATE_FORMAT(created_at, '%d/%m')
    ORDER BY rawDate ASC
  `);

  res.json({
    totalRevenue: Number(orderStats.totalRevenue || 0),
    totalOrders: Number(orderStats.totalOrders || 0),
    pendingOrders: Number(orderStats.pendingOrders || 0),
    totalProducts: Number(productStats.totalProducts || 0),
    outOfStockCount: Number(productStats.outOfStockCount || 0),
    lowStockCount: Number(productStats.lowStockCount || 0),
    totalQuotes: Number(quoteStats.totalQuotes || 0),
    newQuotesCount: Number(quoteStats.newQuotesCount || 0),
    totalUsers: Number(userStats.totalUsers || 0),
    revenueByCategory: revenueByCategory.map((r) => ({
      id: r.id,
      name: r.name,
      revenue: Number(r.revenue || 0),
      soldQty: Number(r.soldQty || 0),
    })),
    topProducts: topProducts.map((p) => ({
      id: p.id,
      name: p.name,
      image: p.image,
      price: Number(p.price || 0),
      stock: Number(p.stock || 0),
      soldQty: Number(p.soldQty || 0),
      revenue: Number(p.revenue || 0),
    })),
    revenueByDay: revenueByDay.map((d) => ({
      day: d.day,
      orderCount: Number(d.orderCount || 0),
      revenue: Number(d.revenue || 0),
    })),
  });
}
