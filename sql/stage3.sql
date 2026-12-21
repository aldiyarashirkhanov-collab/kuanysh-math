-- Этап 3: таймер, честные очки, стрик, рейтинг. Часовой пояс стрика — Asia/Almaty.

-- 1. Сессии таймера: пишутся только через finish_study (там проверки), читать и удалять — свои.
create table if not exists public.study_sessions (
  id bigserial primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  started_at timestamptz not null,
  ended_at timestamptz not null,
  seconds int not null check (seconds between 60 and 21600),
  unique (user_id, started_at)
);
create index if not exists study_sessions_started_idx on public.study_sessions (started_at);
alter table public.study_sessions enable row level security;
drop policy if exists study_sessions_read on public.study_sessions;
create policy study_sessions_read on public.study_sessions for select to authenticated using (user_id = auth.uid());
drop policy if exists study_sessions_del on public.study_sessions;
create policy study_sessions_del on public.study_sessions for delete to authenticated using (user_id = auth.uid());
revoke all on public.study_sessions from anon, authenticated;
grant select, delete on public.study_sessions to authenticated;

-- Не больше 6 часов, не больше реального промежутка, не в будущем, не старше 30 часов,
-- без наложения на свои сессии. Повторная отправка той же сессии безопасна.
create or replace function public.finish_study(p_started timestamptz, p_ended timestamptz, p_seconds int)
returns bigint
language plpgsql security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  v_id bigint;
begin
  if uid is null then raise exception 'not authenticated'; end if;
  if p_started is null or p_ended is null or p_ended <= p_started then raise exception 'bad time'; end if;
  if p_ended > now() + interval '2 minutes' or p_started < now() - interval '30 hours' then raise exception 'bad time'; end if;
  if p_seconds is null or p_seconds < 60 then raise exception 'too short'; end if;
  if p_seconds > 21600 or p_seconds > extract(epoch from (p_ended - p_started)) + 60 then raise exception 'too long'; end if;
  select id into v_id from study_sessions where user_id = uid and started_at = p_started;
  if v_id is not null then return v_id; end if;
  if exists (select 1 from study_sessions where user_id = uid and started_at < p_ended and ended_at > p_started) then
    raise exception 'overlap';
  end if;
  insert into study_sessions (user_id, started_at, ended_at, seconds)
  values (uid, p_started, p_ended, p_seconds) returning id into v_id;
  return v_id;
end $$;
revoke execute on function public.finish_study(timestamptz, timestamptz, int) from public, anon;
grant execute on function public.finish_study(timestamptz, timestamptz, int) to authenticated;

-- 2. Уровни задач (копия из content/problems.json, грузится tools/content/problem_meta.py).
create table if not exists public.problem_meta (
  id text primary key check (char_length(id) <= 40),
  level int not null check (level between 1 and 3)
);
alter table public.problem_meta enable row level security;
drop policy if exists problem_meta_read on public.problem_meta;
create policy problem_meta_read on public.problem_meta for select to authenticated using (true);
revoke all on public.problem_meta from anon, authenticated;
grant select on public.problem_meta to authenticated;

-- 3. Очки за задачу ставит сервер; «решено» не понижается; время решения — серверное.
alter table public.solves add column if not exists solved_at timestamptz;
create index if not exists solves_solved_idx on public.solves (solved_at) where status = 'solved';

create or replace function public.solves_points()
returns trigger
language plpgsql security definer
set search_path = public
as $$
declare v_level int;
begin
  if tg_op = 'UPDATE' and old.status = 'solved' then return old; end if;
  select level into v_level from problem_meta where id = new.problem_id;
  if v_level is null then raise exception 'unknown problem'; end if;
  new.updated_at := now();
  if new.status = 'solved' then
    new.points := 10 * v_level;
    new.solved_at := now();
  else
    new.points := 0;
    new.solved_at := null;
  end if;
  return new;
end $$;
drop trigger if exists solves_points on public.solves;
create trigger solves_points before insert or update on public.solves
  for each row execute function public.solves_points();
revoke execute on function public.solves_points() from public, anon, authenticated;

-- 4. Дни по Алматы: сколько задач решено и сколько секунд таймера (сессия — ко дню начала).
create or replace function public.km_days(p_user uuid default null)
returns table (user_id uuid, d date, solved int, seconds int, ok boolean)
language sql stable security definer
set search_path = public
as $$
  with s as (
    select user_id, (solved_at at time zone 'Asia/Almaty')::date d, count(*)::int n
    from solves where status = 'solved' and solved_at is not null and (p_user is null or user_id = p_user)
    group by 1, 2),
  t as (
    select user_id, (started_at at time zone 'Asia/Almaty')::date d, sum(seconds)::int sec
    from study_sessions where (p_user is null or user_id = p_user)
    group by 1, 2)
  select coalesce(s.user_id, t.user_id), coalesce(s.d, t.d), coalesce(s.n, 0), coalesce(t.sec, 0),
         coalesce(s.n, 0) >= 1 and coalesce(t.sec, 0) >= 3600
  from s full join t on s.user_id = t.user_id and s.d = t.d
$$;
revoke execute on function public.km_days(uuid) from public, anon, authenticated;

-- Серии засчитанных дней: текущая (кончается сегодня или вчера) и лучшая.
create or replace function public.km_streaks(p_user uuid default null)
returns table (user_id uuid, streak int, best int)
language sql stable security definer
set search_path = public
as $$
  with ok as (select user_id, d from km_days(p_user) where ok),
  isl as (select user_id, d, d - (row_number() over (partition by user_id order by d))::int g from ok),
  runs as (select user_id, g, count(*)::int len, max(d) last from isl group by 1, 2),
  today as (select (now() at time zone 'Asia/Almaty')::date t)
  select r.user_id,
         coalesce(max(r.len) filter (where r.last >= (select t from today) - 1), 0),
         max(r.len)
  from runs r group by r.user_id
$$;
revoke execute on function public.km_streaks(uuid) from public, anon, authenticated;

create or replace function public.my_stats()
returns json
language sql stable security definer
set search_path = public
as $$
  with today as (select (now() at time zone 'Asia/Almaty')::date t),
  dd as (select * from km_days(auth.uid())),
  st as (select * from km_streaks(auth.uid()))
  select json_build_object(
    'today', (select t from today),
    'streak', coalesce((select streak from st), 0),
    'best', coalesce((select best from st), 0),
    'today_solved', coalesce((select solved from dd where d = (select t from today)), 0),
    'today_seconds', coalesce((select seconds from dd where d = (select t from today)), 0),
    'days', coalesce((select json_agg(json_build_object('d', d, 'solved', solved, 'seconds', seconds, 'ok', ok) order by d)
                      from dd where d > (select t from today) - 35), '[]'::json))
  where auth.uid() is not null
$$;
revoke execute on function public.my_stats() from public, anon;
grant execute on function public.my_stats() to authenticated;

-- 5. Рейтинг: задачи 10×уровень, час таймера = 10 очков. Период: week | month | all.
create or replace function public.leaderboard(p_period text default 'week')
returns table (user_id uuid, username text, display_name text, grade int, solved int, task_points int,
               seconds int, hour_points int, total int, streak int)
language sql stable security definer
set search_path = public
as $$
  with since as (
    select case p_period
      when 'week' then now() - interval '7 days'
      when 'month' then now() - interval '30 days'
      else '-infinity'::timestamptz end s),
  sv as (select user_id, count(*)::int n, sum(points)::int pts from solves
         where status = 'solved' and solved_at >= (select s from since) group by 1),
  tm as (select user_id, sum(seconds)::int sec from study_sessions
         where started_at >= (select s from since) group by 1),
  st as (select * from km_streaks(null))
  select p.id, p.username, p.display_name, p.grade,
         coalesce(sv.n, 0), coalesce(sv.pts, 0), coalesce(tm.sec, 0), coalesce(tm.sec, 0) / 360,
         coalesce(sv.pts, 0) + coalesce(tm.sec, 0) / 360, coalesce(st.streak, 0)
  from profiles p
  left join sv on sv.user_id = p.id
  left join tm on tm.user_id = p.id
  left join st on st.user_id = p.id
  where auth.uid() is not null and (sv.user_id is not null or tm.user_id is not null)
  order by 9 desc, 5 desc, p.username
$$;
revoke execute on function public.leaderboard(text) from public, anon;
grant execute on function public.leaderboard(text) to authenticated;
