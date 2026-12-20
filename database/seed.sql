USE shopmini;

INSERT INTO categories (name) VALUES
  ('Phòng khách'),
  ('Đèn trang trí'),
  ('Bàn ghế & Kệ gỗ'),
  ('Trang trí tường'),
  ('Decor & Vải dệt');

INSERT INTO products (name, price, image_url, description, stock, category_id) VALUES
  -- 1. Phòng khách (category_id = 1)
  ('Ghế Sofa vải bố 2 chỗ',        4850000, '/images/sofa-vai-bo.jpg',       'Khung gỗ sồi tự nhiên chắc chắn, đệm mút đàn hồi bọc vải bố màu kem ấm cúng, phù hợp phòng khách gia đình.', 6, 1),
  ('Bàn trà gỗ sồi tròn',          1650000, '/images/ban-tra-go-soi.jpg',    'Mặt bàn gỗ sồi phủ dầu lau mịn, bo góc an toàn, phong cách tối giản ấm áp cho không gian tiếp khách.', 10, 1),
  ('Đôn ngồi bọc nỉ kem',           590000, '/images/don-ngoi-ni-kem.jpg',   'Đôn tròn nhỏ gọn bọc vải nỉ màu kem sữa, chân gỗ tiện tròn vững chãi, dễ di chuyển mọi góc phòng.', 14, 1),
  ('Kệ tivi gỗ sồi tối giản',      3290000, '/images/ke-tivi-go-am.jpg',     'Thiết kế cánh lùa thoáng khí kết hợp hộc kéo tiện lợi, giữ phòng khách luôn ngăn nắp và sang trọng.', 4, 1),

  -- 2. Đèn trang trí (category_id = 2)
  ('Đèn thả trần mây tre đan',      780000, '/images/den-tha-may-tre.jpg',   'Chao đèn đan thủ công từ mây tre tự nhiên, tạo hiệu ứng ánh sáng ấm áp cho bàn ăn và phòng khách.', 12, 2),
  ('Đèn ngủ gốm ánh vàng ấm',       490000, '/images/den-ngu-gom-su.jpg',    'Thân gốm men mờ mộc mạc kèm chao vải màu kem, ánh sáng vàng 3000K dịu mắt giúp thư giãn trước khi ngủ.', 18, 2),
  ('Đèn sàn đọc sách thân gỗ',     1290000, '/images/den-san-than-go.jpg',   'Thân gỗ cao thanh lịch kết hợp chao kim loại sơn tĩnh điện, điểm nhấn hoàn hảo cạnh ghế sofa đọc sách.', 0, 2),
  ('Đèn bàn chao vải linen',        620000, '/images/den-ban-chao-vai.jpg',  'Ánh sáng tán đều qua lớp vải linen tự nhiên, tôn lên nét ấm cúng cho bàn làm việc hoặc tủ đầu giường.', 9, 2),

  -- 3. Bàn ghế & Kệ gỗ (category_id = 3)
  ('Kệ sách gỗ thông 4 tầng',      1450000, '/images/ke-sach-go-4-tang.jpg', 'Gỗ thông nhập khẩu vân sáng đẹp, 4 tầng rộng rãi trưng bày sách, cây xanh và đồ decor yêu thích.', 11, 3),
  ('Bàn làm việc gỗ tự nhiên',     2350000, '/images/ban-lam-viec-go.jpg',   'Mặt bàn rộng 120x60cm kèm 2 ngăn kéo ẩn gọn gàng, bề mặt chống thấm dễ lau chùi.', 7, 3),
  ('Ghế thư giãn gỗ bọc đệm',      2150000, '/images/ghe-thu-gian-go.jpg',   'Khung gỗ uốn cong nâng đỡ lưng êm ái, đệm dày màu cam đất tạo điểm nhấn ấm áp cho góc đọc sách.', 5, 3),
  ('Tủ kệ đầu giường gỗ sồi',      1190000, '/images/ke-dau-giuong-go.jpg',  'Thiết kế 1 ngăn kéo + 1 hộc mở gọn gàng, tay nắm gỗ bo tròn tinh tế phù hợp mọi phòng ngủ.', 13, 3),

  -- 4. Trang trí tường (category_id = 4)
  ('Gương tròn viền gỗ sồi',        680000, '/images/guong-tron-vien-go.jpg','Đường kính 60cm, phôi gương Bỉ trong suốt kết hợp khung gỗ sồi bo mịn giúp mở rộng không gian.', 15, 4),
  ('Bộ 3 tranh canvas sắc đất',     890000, '/images/bo-tranh-canvas-dat.jpg','In UV sắc nét trên vải canvas cao cấp, tông màu kem – nâu – cam đất hài hòa, kèm khung gỗ sẵn móc treo.', 10, 4),
  ('Đồng hồ treo tường gỗ mộc',     420000, '/images/dong-ho-go-toi-gian.jpg','Mặt gỗ vân tự nhiên đường kính 30cm, máy kim trôi siêu êm không gây tiếng động ban đêm.', 20, 4),
  ('Kệ thanh gỗ treo tường',        350000, '/images/ke-treo-tuong-go.jpg',  'Thanh gỗ dài 80cm chịu lực tốt, dễ dàng trưng bày khung ảnh, lọ tinh dầu và chậu cây mini.', 16, 4),

  -- 5. Decor & Vải dệt (category_id = 5)
  ('Bình gốm mộc cắm hoa khô',      340000, '/images/binh-gom-hoa-kho.jpg',  'Gốm thủ công bề mặt nhám tự nhiên màu kem cát, phù hợp cắm cỏ lau, hoa khô hoặc nhánh lá tươi.', 22, 5),
  ('Bộ gối tựa sofa thổ cẩm',       290000, '/images/bo-goi-tua-sofa.jpg',   'Set 2 gối kích thước 45x45cm, vỏ cotton dệt họa tiết ấm áp màu cam đất & vàng nghệ, có khóa kéo tháo giặt.', 25, 5),
  ('Thảm trải sàn dệt màu kem',     980000, '/images/tham-trai-san-det.jpg', 'Kích thước 160x230cm dệt sợi cotton pha êm chân, họa tiết hình học nhẹ nhàng cho phòng khách và phòng ngủ.', 8, 5),
  ('Set khay gỗ & nến thơm ấm',     380000, '/images/khay-go-nen-thom.jpg',  'Khay gỗ óc chó đi kèm hũ nến sáp đậu nành hương gỗ đàn hương & vani, mang lại thư giãn trọn vẹn.', 19, 5);

INSERT INTO coupons (code, discount_type, discount_value, min_order, max_discount, usage_limit, expires_at, active) VALUES
  ('LINH10',    'percent', 10,     500000,  500000, 100, '2027-12-31 23:59:59', 1),
  ('TOAM200K',  'fixed',   200000, 2000000, NULL,   50,  '2027-12-31 23:59:59', 1),
  ('FREEDECOR', 'fixed',   50000,  300000,  NULL,   200, '2027-12-31 23:59:59', 1);

INSERT INTO quotes (full_name, phone, email, product_name, note, status) VALUES
  ('Nguyễn Minh Quân', '0908123456', 'quan.nguyen@gmail.com', 'Combo phòng khách căn hộ 68m²', 'Cần tư vấn báo giá combo Sofa vải bố + Bàn trà gỗ sồi + Đèn thả mây tre cho căn hộ mới nhận bàn giao.', 'new'),
  ('Lê Thị Mai Anh',   '0934567890', 'maianh.le@gmail.com',   'Đèn sàn đọc sách thân gỗ',     'Sản phẩm đang hết hàng, cho mình đặt trước 1 chiếc và báo thời gian giao hàng tại Quận 7.', 'contacted'),
  ('Phạm Hoàng Nam',   '0977234567', 'nam.pham@gmail.com',    'Bàn làm việc gỗ tự nhiên',     'Muốn đặt kích thước riêng 140x65cm cùng kệ sách gỗ thông 4 tầng cho góc làm việc tại nhà.', 'done');
