USE shopmini;

INSERT INTO categories (name) VALUES
  ('Thời trang'),
  ('Điện tử'),
  ('Gia dụng'),
  ('Phụ kiện');

INSERT INTO products (name, price, image_url, description, stock, category_id) VALUES
  ('Áo thun basic',          150000, 'https://placehold.co/400x300?text=Ao+thun',       'Áo thun cotton 100%, form regular, thấm hút mồ hôi tốt.', 12, 1),
  ('Quần jean slim',         420000, 'https://placehold.co/400x300?text=Quan+jean',     'Quần jean co giãn nhẹ, ống đứng ôm vừa.',                  5, 1),
  ('Tai nghe Bluetooth',     690000, 'https://placehold.co/400x300?text=Tai+nghe',      'Tai nghe không dây, pin 20 giờ, Bluetooth 5.3.',           0, 2),
  ('Bình giữ nhiệt 500ml',   185000, 'https://placehold.co/400x300?text=Binh+nuoc',     'Bình inox 2 lớp, giữ nóng 12 giờ, giữ lạnh 24 giờ.',      20, 3),
  ('Balo laptop 15 inch',    550000, 'https://placehold.co/400x300?text=Balo',          'Balo chống sốc cho laptop đến 15,6 inch, nhiều ngăn.',     8, 4),
  ('Chuột không dây',        245000, 'https://placehold.co/400x300?text=Chuot',         'Chuột không dây 2.4 GHz, pin AA dùng khoảng 12 tháng.',   15, 2),
  ('Áo khoác hoodie nỉ',     390000, 'https://placehold.co/400x300?text=Hoodie',        'Áo hoodie nỉ bông dày dặn, giữ ấm tốt.',                  10, 1),
  ('Bàn phím cơ mini',       780000, 'https://placehold.co/400x300?text=Ban+phim',      'Bàn phím cơ 68 phím nhỏ gọn, đèn nền LED.',                7, 2),
  ('Đèn bàn học chống cận',  320000, 'https://placehold.co/400x300?text=Den+ban',       'Đèn LED 3 chế độ ánh sáng, điều chỉnh độ sáng linh hoạt.',14, 3),
  ('Ly sứ giữ nhiệt 350ml',  120000, 'https://placehold.co/400x300?text=Ly+su',         'Ly sứ cao cấp kèm nắp đậy silicon chống tràn.',           25, 3),
  ('Mũ lưỡi trai cotton',     99000, 'https://placehold.co/400x300?text=Mu+luoi+trai',  'Mũ lưỡi trai vải kaki cotton thoáng mát, dễ phối đồ.',    30, 4),
  ('Ví da nam',              280000, 'https://placehold.co/400x300?text=Vi+da',         'Ví da bò thật, nhiều ngăn đựng thẻ.',                      9, 4);