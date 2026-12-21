# kuanysh-math — памятка для Claude

- Тренажёр олимпиадной **теории чисел** для Куаныша (и всех желающих). Пользователь (Алдияр) пишет по-русски — отвечай по-русски.
- ТЗ: `docs/superpowers/specs/2026-12-20-kuanysh-math-design.md`; планы этапов в `docs/superpowers/plans/`.
- Сайт: один `index.html` (vanilla JS + supabase-js + KaTeX). Тексты интерфейса только через `t(key)`, словарь `I18N` ru/en/kk (нет ключа → русский).
- Тесты: `node test/<имя>.test.js` (Playwright + `test/mock-supabase.js`), скриншоты в `test/out/`.
- Supabase: проект `ovaqsoxzaoiadbabixuw` (eu-central-1), через MCP `mcp__Supabase__*`. Миграции — `sql/stageN.sql`, применяй сам через `apply_migration`.
- Вход: логин + пароль, почта-заглушка `<логин>@kuanysh-math.app`. Админы — логины `kuanysh`, `aldiyar` (триггер `handle_new_user`).
- Задачи берём с matol.ru и daryn.kz, всегда со ссылкой на источник.
- Этапы: 1 каркас ✔, 2 теоремы и задачи ✔ (42 теоремы, 74 задачи; контент в `content/*.json`, генераторы в `tools/content/`), 3 стрик (≥1 задача И ≥60 мин таймера за день, Asia/Almaty) + таймер + рейтинг, 4 карточки, календарь, админка, 5 AI-помощник — в самом конце.
- Долг для этапа 3: очки в `solves.points` пишет клиент (RLS пускает 0..30) — для рейтинга считать очки на сервере (триггер по уровню задачи).
- Хостинг: GitHub Pages из `main`. Библиотеки (supabase-js, KaTeX) лежат в `vendor/` — без CDN (jsdelivr бывает недоступен); обновлять копированием из node_modules.
