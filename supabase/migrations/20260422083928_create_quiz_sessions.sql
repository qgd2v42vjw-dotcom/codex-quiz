create table if not exists quiz_sessions (
  id uuid default gen_random_uuid() primary key,
  book_title text not null,
  author text not null,
  score integer not null,
  total integer not null,
  created_at timestamptz default now()
);

alter table quiz_sessions enable row level security;

create policy "allow all" on quiz_sessions
  for all using (true) with check (true);
