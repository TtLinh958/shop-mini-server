import { products, generateId } from "../data/products.js";

// 1. GET /api/products?keyword=thun&category=Thời trang
export function getAll(req, res) {
  const { keyword = "", category } = req.query;
  const kw = keyword.toLowerCase();
  const result = products.filter(
    (p) =>
      p.name.toLowerCase().includes(kw) &&
      (!category || p.category === category)
  );
  res.json(result);
}

// 2. GET /api/products/:id
export function getById(req, res) {
  const product = products.find((p) => p.id === Number(req.params.id));
  if (!product) {
    return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
  }
  res.json(product);
}

// 3. POST /api/products
export function create(req, res) {
  const { name, price, category, stock = 0 } = req.body;
  if (!name || typeof price !== "number" || price < 0 || !category) {
    return res
      .status(400)
      .json({ message: "Thiếu name, category hoặc price không hợp lệ" });
  }
  const product = { id: generateId(), name, price, category, stock };
  products.push(product);
  res.status(201).json(product); // 201 Created
}

// 4. PUT /api/products/:id (Bài tập 3: bổ sung kiểm tra price, stock, name, category)
export function update(req, res) {
  const index = products.findIndex((p) => p.id === Number(req.params.id));
  if (index === -1) {
    return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
  }

  const { name, price, category, stock } = req.body;
  if (
    (name !== undefined && !name) ||
    (category !== undefined && !category) ||
    (price !== undefined && (typeof price !== "number" || price < 0)) ||
    (stock !== undefined && (typeof stock !== "number" || stock < 0))
  ) {
    return res
      .status(400)
      .json({ message: "Dữ liệu cập nhật không hợp lệ (name, category, price hoặc stock)" });
  }

  products[index] = {
    ...products[index],
    ...req.body,
    id: products[index].id,
  };
  res.json(products[index]);
}

// 5. DELETE /api/products/:id
export function remove(req, res) {
  const index = products.findIndex((p) => p.id === Number(req.params.id));
  if (index === -1) {
    return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
  }
  products.splice(index, 1);
  res.status(204).end(); // 204 No Content
}

// Bài tập 1: PATCH /api/products/:id/stock (chỉ nhận { stock: số }, trả 400 nếu âm)
export function updateStock(req, res) {
  const index = products.findIndex((p) => p.id === Number(req.params.id));
  if (index === -1) {
    return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
  }

  const { stock } = req.body;
  if (typeof stock !== "number" || stock < 0) {
    return res
      .status(400)
      .json({ message: "stock phải là số không âm" });
  }

  products[index].stock = stock;
  res.json(products[index]);
}

// Bài tập 2: GET /api/categories (trả danh sách tên danh mục không trùng)
export function getCategories(req, res) {
  const categories = [...new Set(products.map((p) => p.category))];
  res.json(categories);
}