-- total analisis semua user di satu rentang waktu, buat ngelindungin kuota
-- gemini. security definer karena rls cuma ngasih lihat baris milik sendiri.
-- yang keluar cuma angka, isi analisisnya gak ikut.
--
-- tiap user dihitung paling banyak 3 (sama kayak DAILY_INSIGHT_CAP), jadi
-- satu akun yang ngisi banyak baris sendiri gak bisa ngabisin jatah semua.
create or replace function public.count_insights_between(
  start_ts timestamptz,
  end_ts timestamptz
)
returns bigint
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(sum(least(per_user.jumlah, 3)), 0)::bigint
  from (
    select count(*) as jumlah
    from public.insights
    where created_at >= start_ts and created_at < end_ts
    group by user_id
  ) as per_user
$$;

revoke execute on function public.count_insights_between(timestamptz, timestamptz)
  from public, anon;
grant execute on function public.count_insights_between(timestamptz, timestamptz)
  to authenticated;

create index insights_created_idx on public.insights (created_at);

-- batas harian dihitung dari baris di tabel ini. kalau barisnya bisa dihapus
-- atau diubah tanggalnya lewat api supabase langsung, batasnya bisa diakalin.
-- jadi yang boleh cuma baca sama nambah.
drop policy "user akses data sendiri" on public.insights;
create policy "baca analisis sendiri" on public.insights
  for select using (auth.uid() = user_id);
create policy "tambah analisis sendiri" on public.insights
  for insert with check (auth.uid() = user_id);
