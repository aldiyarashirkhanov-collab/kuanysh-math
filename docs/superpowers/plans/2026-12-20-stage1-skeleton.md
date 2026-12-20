# Этап 1: каркас kuanysh-math — план

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Рабочий сайт на GitHub Pages: регистрация и вход по логину, переключатель ru/en/kk, пустые разделы-заглушки, база с профилями и админами.

**Architecture:** Один `index.html` (vanilla JS + supabase-js из CDN), хеш-роутер `#home|#theory|#tasks|#rating|#profile`. Профили в Supabase создаются триггером на `auth.users`. Тесты — Playwright против поддельного supabase (`test/mock-supabase.js`), как в biodaiyndyq.

**Tech Stack:** HTML/CSS/JS, supabase-js@2 (jsdelivr), KaTeX (jsdelivr, подключаем уже на этом этапе), Supabase Postgres, Playwright, GitHub Pages.

**Spec:** `docs/superpowers/specs/2026-12-20-kuanysh-math-design.md`

## Global Constraints

- Supabase: URL `https://ovaqsoxzaoiadbabixuw.supabase.co`, ключ — publishable/anon ключ проекта.
- Почта-заглушка: `<логин>@kuanysh-math.app`; логин `^[a-z0-9_]{3,20}$`; пароль ≥ 6.
- Языки `ru` (по умолчанию), `en`, `kk`; выбор в `localStorage['km_lang']` и `profiles.lang`.
- Админы: логины `kuanysh` и `aldiyar` получают `is_admin = true` при регистрации.
- Тексты интерфейса — только через `t(key)`; нет ключа в языке → берём `ru`.
- Коммиты на `main`, сообщения по-русски, с трейлерами сессии.

## Review Focus

1. Логин кириллицей / с пробелом → понятная ошибка на выбранном языке, запрос не уходит. (Task 2, тест `bad-username`)
2. Занятый логин → «Этот логин уже занят», а не сырой текст Supabase. (Task 2, тест `taken`)
3. Язык сохраняется после перезагрузки и до входа (экран входа тоже переведён). (Task 2, тест `lang-persist`)
4. Неверный пароль → «Неверный логин или пароль». (Task 2, тест `wrong-pass`)
5. Ключ без перевода на kk → показывается русский текст, а не `undefined`/ключ. (Task 2, тест `i18n-fallback`)

---

### Task 1: Схема базы

**Files:**
- Create: `sql/stage1.sql`

**Interfaces:**
- Produces: таблица `profiles(id uuid pk → auth.users, username text unique, display_name text, lang text default 'ru', grade int null check 7..11, is_admin bool default false, created_at)`; функция `is_admin() returns bool`; RPC `username_available(p_username text) returns bool`; триггер `on_auth_user_created` берёт `username`, `display_name` из `raw_user_meta_data`, ставит `is_admin` для `kuanysh`/`aldiyar`.
- RLS: `profiles` читают все вошедшие; меняет свою строку только владелец, при этом `is_admin` менять нельзя (column grant без `is_admin`).

- [ ] **Step 1:** Написать `sql/stage1.sql`.
- [ ] **Step 2:** Применить через `mcp__Supabase__apply_migration` (project `ovaqsoxzaoiadbabixuw`, name `stage1`).
- [ ] **Step 3:** Проверить `execute_sql`: `select username_available('kuanysh')` → `true`; `mcp__Supabase__get_advisors` (security) без новых ошибок по `profiles`.
- [ ] **Step 4:** Commit `sql/stage1.sql`.

### Task 2: index.html — вход, языки, разделы

**Files:**
- Create: `index.html`, `test/mock-supabase.js` (копия из biodaiyndyq + `auth.signUp/signInWithPassword/getSession/onAuthStateChange/signOut` по `window.__AUTH`), `test/stage1.test.js`

**Interfaces:**
- Consumes: Task 1 (`profiles`, `username_available`).
- Produces (глобальные функции, на них опираются этапы 2–4): `t(key, vars?) → string`, `setLang(code)`, `route()` по `location.hash`, `shell(tab, html) → HTMLElement` (шапка + меню + переключатель языка), `me` (строка `profiles` текущего), `sb` (клиент), `$`, `$$`, `esc(s)`, `renderMath(el)` (KaTeX auto-render).

- [ ] **Step 1: Тесты** `test/stage1.test.js` (запуск `node test/stage1.test.js` → `ALL OK`):
  - `bad-username`: ввод `Қуаныш 1` → текст ошибки содержит `3–20`, `signUp` не вызван.
  - `taken`: `username_available` → false → «Этот логин уже занят».
  - `wrong-pass`: `signInWithPassword` вернул `Invalid login credentials` → «Неверный логин или пароль».
  - `signup-ok`: успешная регистрация → виден `#home`, в шапке display_name.
  - `lang-persist`: на экране входа выбрать `en` → reload → кнопка «Sign in»; выбрать `kk` → «Кіру».
  - `i18n-fallback`: удалить ключ из `I18N.kk` → `t()` возвращает русский текст.
  - `nav`: клики по меню переводят на `#theory`, `#tasks`, `#rating`, `#profile`, без `pageerror`.
  - Скриншоты телефон/iPad в `test/out/` (в `.gitignore`).
- [ ] **Step 2:** Запустить — FAIL (нет `index.html`).
- [ ] **Step 3:** Написать `index.html`: конфиг, `I18N = {ru, en, kk}`, экран входа/регистрации (поля: логин, имя в рейтинге, класс 7–11, пароль), разделы-заглушки «скоро» с названиями «Теория», «Задачи», «Рейтинг», «Профиль». Стиль свой (не копия biodaiyndyq): светлая/тёмная тема, Golos Text, акцент — синий.
- [ ] **Step 4:** Запустить тест — `ALL OK`.
- [ ] **Step 5:** Commit.

### Task 3: Публикация и памятка

**Files:**
- Create: `CLAUDE.md` (памятка: стек, проект Supabase, как запускать тесты, номера этапов), `.gitignore` (`test/out/`)

- [ ] **Step 1:** Push в `main`; включить Pages: `gh api -X POST repos/aldiyarashirkhanov-collab/kuanysh-math/pages -f 'source[branch]=main' -f 'source[path]=/'`.
- [ ] **Step 2:** Проверить `curl -s -o /dev/null -w '%{http_code}' https://aldiyarashirkhanov-collab.github.io/kuanysh-math/` → `200` (может занять пару минут).
- [ ] **Step 3:** Сквозная проверка на живой базе через `execute_sql` после ручной регистрации пользователя — профиль создан, `is_admin` у `aldiyar`.
