# Этап 3: стрик, таймер, рейтинг — план

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** таймер занятий, честные очки (считает сервер), ежедневный стрик и общий рейтинг.

**Architecture:** вся «защита от накрутки» — в Postgres: сессии таймера пишутся только через `finish_study` с проверками, очки за задачу ставит триггер по таблице уровней `problem_meta`, стрик и рейтинг считают функции. Клиент (`index.html`) хранит идущий таймер в localStorage и отправляет готовую сессию; при ошибке сети — очередь.

**Tech Stack:** vanilla JS в `index.html`, Supabase (SQL-функции, RLS), Playwright + `test/mock-supabase.js`.

**Spec:** `docs/superpowers/specs/2026-12-20-kuanysh-math-design.md`

## Global Constraints

- Стрик: день засчитан, если решена ≥1 задача **И** таймер ≥ 60 минут за этот день. Часовой пояс — Asia/Almaty.
- Очки рейтинга: задача = 10 × сложность (1–3), час таймера = 10 (округление вниз: `floor(секунды / 360)`).
- Языки ru/en/kk — все новые строки во всех трёх.
- Без внешних CDN (всё в `vendor/`).

## Review Focus

1. Подделка очков/времени через API — сервер обязан отвергать: сессия > 6 ч, время больше реального промежутка, в будущем, старше 30 ч, наложение на свою же сессию; очки задачи не берутся от клиента.
2. Сессия, переходящая через полночь (Алматы), — относится ко дню начала (ruling, см. ниже).
3. Вкладку закрыли с идущим таймером — при следующем открытии таймер продолжает считать с сохранённого начала; повторная отправка той же сессии не дублирует её.
4. Сеть упала при «Стоп» — сессия в очереди `km_tq`, отправляется при следующем запуске.
5. Таймер забыт на ночь — каждые 2 ч вопрос «Ты ещё тут?», без ответа 5 мин — пауза с момента вопроса; 6 ч — автостоп.

---

### Task 1: SQL — сессии, честные очки, стрик, рейтинг

**Files:** Create `sql/stage3.sql`, `tools/content/problem_meta.py` (печатает SQL `insert … on conflict` из `content/problems.json`). Применить миграцией `stage3`.

**Interfaces — Produces:**
- `study_sessions(id, user_id, started_at, ended_at, seconds)`; RLS: select/delete своих.
- `finish_study(p_started timestamptz, p_ended timestamptz, p_seconds int) → bigint` (проверки как в Review Focus 1; повтор с тем же `p_started` возвращает старый id).
- `problem_meta(id text pk, level int 1..3)`; select всем авторизованным.
- `solves.solved_at timestamptz`; триггер `solves_points` (before insert/update): solved не понижается; `points = 10*level` при solved, иначе 0; `solved_at = now()` при первом solved; неизвестная задача — ошибка.
- `my_stats() → json {streak, best, today_solved, today_seconds, days: [{d, solved, seconds}] за 35 дней}`.
- `leaderboard(p_period text 'week'|'month'|'all') → table(user_id, username, display_name, grade, solved, task_points, seconds, hour_points, total, streak)` по убыванию total.

- [ ] Написать SQL; проверить через `execute_sql` на тестовых данных в транзакции с `rollback`: дубль сессии, наложение, 7 ч, подделанные points=30 на задаче уровня 1 → 10, понижение solved→failed не проходит, стрик 3 дня подряд = 3, вчера засчитан/сегодня нет = 1+…
- [ ] Применить миграцию, загрузить `problem_meta`, пересчитать существующие `solves`.
- [ ] Коммит.

### Task 2: Таймер в интерфейсе

**Files:** Modify `index.html`, `test/mock-supabase.js` (rpc `finish_study`, `my_stats`, `leaderboard` через `window.__RPC`); Create `test/stage3.test.js`.

**Interfaces — Produces:** `tmGet()/tmSet()` (localStorage `km_timer`: `{start, acc, runFrom, check, ask}`), `tmNow(s) → секунды`, `tmFinish()`, очередь `km_tq`; вкладка `#timer`; значок таймера в шапке.

- [ ] Тесты (сначала падают): старт → в шапке значок; reload — таймер продолжается; «Стоп» < 1 мин — не сохраняется; «Стоп» после подмены времени на 61 мин — вызван `finish_study` с `p_seconds≈3660`; ошибка сети — запись в `km_tq` и повтор при загрузке; вопрос «Ты ещё тут?» через 2 ч.
- [ ] Реализовать, тесты зелёные, коммит.

### Task 3: Стрик на главной и рейтинг

**Files:** Modify `index.html`, `test/stage3.test.js`.

- [ ] Тесты: главная показывает стрик и сегодняшний прогресс (задача ✔/✖, минуты из 60), календарь 5 недель; рейтинг рисует строки из `leaderboard`, переключатель неделя/месяц/всё, своя строка выделена; kk/en строки на месте.
- [ ] Реализовать, все тесты (`npm test`) зелёные, коммит, CLAUDE.md.

## Rulings заранее
- Сессия через полночь относится ко дню начала — проще и почти не влияет.
- Предметы, помидоры и «кто сейчас занимается» из biodaiyndyq не переносим — не просили.
