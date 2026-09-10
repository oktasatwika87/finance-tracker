-- seed default categories (global, user_id null)
insert into categories (name, type) values
  ('Gaji', 'income'),
  ('Bonus', 'income'),
  ('Investasi', 'income'),
  ('Lainnya', 'income'),
  ('Makanan', 'expense'),
  ('Transportasi', 'expense'),
  ('Belanja', 'expense'),
  ('Tagihan', 'expense'),
  ('Hiburan', 'expense'),
  ('Kesehatan', 'expense'),
  ('Pendidikan', 'expense'),
  ('Lainnya', 'expense');
