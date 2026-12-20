-- LINH DECOR – thiết kế CSDL (MySQL 8)
DROP DATABASE IF EXISTS shopmini;
CREATE DATABASE shopmini CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE shopmini;

CREATE TABLE categories (
  id   INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE products (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(200) NOT NULL,
  price       INT UNSIGNED NOT NULL,            -- VNĐ, không có phần lẻ
  image_url   VARCHAR(500),
  description TEXT,
  stock       INT UNSIGNED NOT NULL DEFAULT 0,
  category_id INT NOT NULL,
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id)
);

CREATE TABLE users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  full_name     VARCHAR(100) NOT NULL,
  email         VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,           -- chỉ lưu mật khẩu đã băm bcrypt
  role          ENUM('customer', 'admin') NOT NULL DEFAULT 'customer',
  created_at    DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE coupons (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  code           VARCHAR(50) NOT NULL UNIQUE,
  discount_type  ENUM('percent', 'fixed') NOT NULL,
  discount_value INT UNSIGNED NOT NULL,
  min_order      INT UNSIGNED NOT NULL DEFAULT 0,
  max_discount   INT UNSIGNED NULL,
  usage_limit    INT UNSIGNED NOT NULL DEFAULT 100,
  used_count     INT UNSIGNED NOT NULL DEFAULT 0,
  expires_at     DATETIME NULL,
  active         TINYINT(1) NOT NULL DEFAULT 1,
  created_at     DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE orders (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  user_id         INT NULL,
  customer_name   VARCHAR(100) NOT NULL,
  phone           VARCHAR(20) NOT NULL,
  address         VARCHAR(255) NOT NULL,
  coupon_code     VARCHAR(50) NULL,
  discount_amount INT UNSIGNED NOT NULL DEFAULT 0,
  total           INT UNSIGNED NOT NULL,
  status          ENUM('pending', 'confirmed', 'shipping', 'done', 'cancelled') NOT NULL DEFAULT 'pending',
  created_at      DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE order_items (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  order_id   INT NOT NULL,
  product_id INT NOT NULL,
  quantity   INT UNSIGNED NOT NULL,
  unit_price INT UNSIGNED NOT NULL,              -- giá tại thời điểm mua
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id)
);

CREATE TABLE reviews (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  user_id    INT NOT NULL,
  rating     TINYINT UNSIGNED NOT NULL,
  comment    TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_product_user (product_id, user_id),
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE quotes (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  full_name    VARCHAR(100) NOT NULL,
  phone        VARCHAR(20) NOT NULL,
  email        VARCHAR(150) NOT NULL,
  product_name VARCHAR(200) DEFAULT '',
  note         TEXT NOT NULL,
  status       ENUM('new', 'contacted', 'done') NOT NULL DEFAULT 'new',
  created_at   DATETIME DEFAULT CURRENT_TIMESTAMP
);
