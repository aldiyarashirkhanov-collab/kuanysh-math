-- Этап 5: AI-помощник. Лимит запросов в день и общий кэш подсказок.
-- Пишет сюда только Edge Function «ai» (service role); ученик видит лишь свой счётчик.
create table if not exists public.ai_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  used int not null default 0,
  primary key (user_id, day)
);
alter table public.ai_usage enable row level security;
drop policy if exists ai_usage_read on public.ai_usage;
create policy ai_usage_read on public.ai_usage for select to authenticated using (user_id = (select auth.uid()));

-- key: 'hint:<problem_id>:<step>:<lang>'
create table if not exists public.ai_cache (
  key text primary key check (char_length(key) between 3 and 120),
  body text not null check (char_length(body) <= 20000),
  model text,
  created_at timestamptz not null default now()
);
alter table public.ai_cache enable row level security;

create or replace function public.ai_take(p_user uuid, p_limit int)
returns int language plpgsql security definer set search_path = public as $$
declare d date := (now() at time zone 'Asia/Almaty')::date; v int;
begin
  insert into ai_usage (user_id, day, used) values (p_user, d, 1)
  on conflict (user_id, day) do update set used = ai_usage.used + 1 where ai_usage.used < p_limit
  returning used into v;
  return coalesce(v, -1);
end $$;

create or replace function public.ai_refund(p_user uuid)
returns void language sql security definer set search_path = public as $$
  update ai_usage set used = greatest(used - 1, 0)
  where user_id = p_user and day = (now() at time zone 'Asia/Almaty')::date
$$;

revoke execute on function public.ai_take(uuid, int) from public, anon, authenticated;
revoke execute on function public.ai_refund(uuid) from public, anon, authenticated;
grant execute on function public.ai_take(uuid, int) to service_role;
grant execute on function public.ai_refund(uuid) to service_role;
