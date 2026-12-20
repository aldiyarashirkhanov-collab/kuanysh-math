-- Этап 2: отметки о решённых задачах (контент задач — в content/*.json).
create table if not exists public.solves (
  user_id uuid not null references public.profiles(id) on delete cascade,
  problem_id text not null check (char_length(problem_id) <= 40),
  status text not null check (status in ('solved','failed')),
  via text not null check (via in ('answer','self')),
  points int not null default 0 check (points between 0 and 30),
  updated_at timestamptz not null default now(),
  primary key (user_id, problem_id)
);
alter table public.solves enable row level security;
drop policy if exists solves_read on public.solves;
create policy solves_read on public.solves for select to authenticated using (true);
drop policy if exists solves_ins on public.solves;
create policy solves_ins on public.solves for insert to authenticated with check (user_id = auth.uid());
drop policy if exists solves_upd on public.solves;
create policy solves_upd on public.solves for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
revoke all on public.solves from anon, authenticated;
grant select, insert, update on public.solves to authenticated;
create index if not exists solves_updated_idx on public.solves (updated_at);
