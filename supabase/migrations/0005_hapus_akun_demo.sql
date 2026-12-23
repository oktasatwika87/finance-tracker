-- akun demo yang umurnya lewat 7 hari dihapus tiap jam 19.00 utc (02.00 wib).
-- transaksi, analisis, sama anggarannya ikut kehapus lewat on delete cascade.
create extension if not exists pg_cron with schema pg_catalog;
grant usage on schema cron to postgres;
grant all privileges on all tables in schema cron to postgres;

select cron.schedule(
  'hapus-akun-demo',
  '0 19 * * *',
  $$
    delete from auth.users
    where is_anonymous is true
      and created_at < now() - interval '7 days'
  $$
);
