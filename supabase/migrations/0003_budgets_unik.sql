-- satu anggaran per kategori buat tiap user. category_id null artinya
-- anggaran total. unique biasa nganggep null selalu beda, jadi anggaran
-- total bisa dobel, makanya pakai nulls not distinct (postgres 15+).
alter table budgets
  add constraint budgets_user_category_key
  unique nulls not distinct (user_id, category_id);
