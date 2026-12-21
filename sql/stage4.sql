-- Этап 4: календарь олимпиад, карточки теорем, добавленный админами контент.

-- 1. Олимпиады: читают все вошедшие, пишут админы.
create table if not exists public.olympiads (
  id bigserial primary key,
  title text not null check (char_length(title) between 1 and 120),
  starts_on date not null,
  ends_on date,
  reg_deadline date,
  url text check (url is null or url ~ '^https://[^\s]+$'),
  note text check (note is null or char_length(note) <= 300),
  created_by uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  check (ends_on is null or ends_on >= starts_on),
  check (reg_deadline is null or reg_deadline <= starts_on)
);
create index if not exists olympiads_starts_idx on public.olympiads (starts_on);
alter table public.olympiads enable row level security;
drop policy if exists olympiads_read on public.olympiads;
create policy olympiads_read on public.olympiads for select to authenticated using (true);
drop policy if exists olympiads_admin on public.olympiads;
create policy olympiads_admin on public.olympiads for all to authenticated using (public.is_admin()) with check (public.is_admin());
revoke all on public.olympiads from anon, authenticated;
grant select, insert, update, delete on public.olympiads to authenticated;
grant usage on sequence public.olympiads_id_seq to authenticated;

-- 2. Карточки теорем: интервальное повторение (коробки 1..5), только свои записи.
create table if not exists public.card_reviews (
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  theorem_id text not null check (char_length(theorem_id) <= 40),
  box int not null default 1 check (box between 1 and 5),
  due date not null,
  reviews int not null default 1 check (reviews >= 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, theorem_id)
);
alter table public.card_reviews enable row level security;
drop policy if exists card_reviews_own on public.card_reviews;
create policy card_reviews_own on public.card_reviews for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
revoke all on public.card_reviews from anon, authenticated;
grant select, insert, update, delete on public.card_reviews to authenticated;

-- 3. Задачи и теоремы, добавленные админами (подмешиваются к content/*.json на клиенте).
create table if not exists public.content_extra (
  id text primary key check (id ~ '^[a-z0-9-]{2,40}$'),
  kind text not null check (kind in ('problem', 'theorem')),
  data jsonb not null check (jsonb_typeof(data) = 'object' and octet_length(data::text) <= 20000),
  created_by uuid default auth.uid() references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);
alter table public.content_extra enable row level security;
drop policy if exists content_extra_read on public.content_extra;
create policy content_extra_read on public.content_extra for select to authenticated using (true);
drop policy if exists content_extra_admin on public.content_extra;
create policy content_extra_admin on public.content_extra for all to authenticated using (public.is_admin()) with check (public.is_admin());
revoke all on public.content_extra from anon, authenticated;
grant select, insert, update, delete on public.content_extra to authenticated;

-- Уровень новой задачи — в problem_meta, чтобы её можно было отметить решённой.
create or replace function public.content_extra_meta()
returns trigger
language plpgsql security definer
set search_path = public
as $$
declare v_level int;
begin
  new.updated_at := now();
  if new.kind = 'problem' then
    v_level := case when new.data->>'level' ~ '^[123]$' then (new.data->>'level')::int end;
    if v_level is null then raise exception 'level must be 1..3'; end if;
    insert into problem_meta (id, level) values (new.id, v_level)
      on conflict (id) do update set level = excluded.level;
  end if;
  return new;
end $$;
drop trigger if exists content_extra_meta on public.content_extra;
create trigger content_extra_meta before insert or update on public.content_extra
  for each row execute function public.content_extra_meta();
revoke execute on function public.content_extra_meta() from public, anon, authenticated;
