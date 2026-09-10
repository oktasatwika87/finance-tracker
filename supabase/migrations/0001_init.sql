-- categories: predefined + custom per user
create table categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  name text not null,
  type text not null check (type in ('income','expense'))
);

create table transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  amount numeric(14,2) not null check (amount > 0),
  type text not null check (type in ('income','expense')),
  category_id uuid references categories(id) on delete set null,
  note text,
  date date not null,
  created_at timestamptz default now()
);

create table insights (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  content text not null,
  model text,
  prompt_version text,
  period_start date,
  period_end date,
  created_at timestamptz default now()
);

create table budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category_id uuid references categories(id) on delete cascade,
  monthly_limit numeric(14,2) not null check (monthly_limit > 0),
  created_at timestamptz default now()
);

create index transactions_user_date_idx on transactions (user_id, date desc);
create index insights_user_created_idx on insights (user_id, created_at desc);
create index categories_user_idx on categories (user_id);

alter table transactions enable row level security;
create policy "user akses data sendiri" on transactions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

alter table insights enable row level security;
create policy "user akses data sendiri" on insights
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

alter table budgets enable row level security;
create policy "user akses data sendiri" on budgets
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

alter table categories enable row level security;
create policy "baca kategori sendiri + global" on categories
  for select using (user_id is null or auth.uid() = user_id);
create policy "buat kategori sendiri" on categories
  for insert with check (auth.uid() = user_id);
create policy "ubah kategori sendiri" on categories
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "hapus kategori sendiri" on categories
  for delete using (auth.uid() = user_id);
