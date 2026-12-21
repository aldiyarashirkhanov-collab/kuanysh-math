# kuanysh-math — памятка для Claude

- Тренажёр олимпиадной **теории чисел** для Куаныша (и всех желающих). Пользователь (Алдияр) пишет по-русски — отвечай по-русски.
- ТЗ: `docs/superpowers/specs/2026-12-20-kuanysh-math-design.md`; планы этапов в `docs/superpowers/plans/`.
- Сайт: один `index.html` (vanilla JS + supabase-js + KaTeX). Тексты интерфейса только через `t(key)`, словарь `I18N` ru/en/kk (нет ключа → русский).
- Тесты: `node test/<имя>.test.js` (Playwright + `test/mock-supabase.js`), скриншоты в `test/out/`.
- Supabase: проект `ovaqsoxzaoiadbabixuw` (eu-central-1), через MCP `mcp__Supabase__*`. Миграции — `sql/stageN.sql`, применяй сам через `apply_migration`.
- Вход: логин + пароль, почта-заглушка `<логин>@kuanysh-math.app`. Админы — логины `kuanysh`, `aldiyar` (триггер `handle_new_user`).
- Задачи берём с matol.ru и daryn.kz, всегда со ссылкой на источник.
- Этапы: 1 каркас ✔, 2 теоремы и задачи ✔ (42 теоремы, 74 задачи; контент в `content/*.json`, генераторы в `tools/content/`), 3 стрик (≥1 задача И ≥60 мин таймера за день, Asia/Almaty) + таймер + рейтинг ✔, 4 карточки, календарь олимпиад, админка ✔, 5 AI-помощник ✔.
- Этап 3 (`sql/stage3.sql`): очки задач ставит триггер `solves_points` по `problem_meta` (уровни). **Добавил задачи в content — прогони `python3 tools/content/problem_meta.py` и выполни SQL**, иначе отметка новой задачи упадёт «unknown problem». Сессии таймера — только через `finish_study`; стрик/рейтинг — `my_stats()`, `leaderboard(p_period)`.
- Этап 4 (`sql/stage4.sql`): `olympiads` (пишут только админы), `card_reviews` (коробки 1–5, интервалы 1/3/7/16/35 дн., новых ≤10/день — счётчик в localStorage `km_cnew:<uid>`), `content_extra` — задачи/теоремы из `#admin`; `loadContent()` подмешивает их к `content/*.json` (тот же id — замена, битые пропускаются, проверка `okExtra`). Триггер `content_extra_meta` сам пишет уровень в `problem_meta`, так что для задач из админки `problem_meta.py` не нужен.
- Меню: на телефоне 5 вкладок + «Ещё» (`#more`: карточки, олимпиады, профиль, админка); классы `nx`/`mob` в `TABS`.
- Хостинг: GitHub Pages из `main`. Библиотеки (supabase-js, KaTeX) лежат в `vendor/` — без CDN (jsdelivr бывает недоступен); обновлять копированием из node_modules.
- Этап 5 (`sql/stage5.sql`, функция `supabase/functions/ai/index.ts`): Gemini через Edge Function `ai` — `hint` (шаг 1–2, общий кэш `ai_cache`), `check` (разбор решения ученика, очки не даёт), `ask` (чат по теореме), `ping`. Лимит `AI_DAILY_LIMIT` (30/день, у админов без лимита) через `ai_take`/`ai_refund`. Ключ — секрет `GEMINI_API_KEY` в проекте ovaqsoxzaoiadbabixuw. Контент функция берёт с GitHub Pages (`content/*.json`) + `content_extra`. Разворачивается целиком через `deploy_edge_function` (файл один). Тест: `AI_NO_SERVE=1 deno run -A test/ai-function.test.ts` (deno ставится `npm i deno`).
