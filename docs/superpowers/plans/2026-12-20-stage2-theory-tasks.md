# Этап 2: теоремы и задачи — план

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Разделы «Теория» (≈40 теорем теории чисел с объяснениями, ru/en/kk) и «Задачи» (≈150 задач с matol.ru и daryn.kz) с фильтром по теме и классу, проверкой ответа и отметкой «решил».

**Architecture:** Контент — статические файлы `content/*.json` в репозитории (Pages отдаёт их рядом с `index.html`). В базе — только таблица `solves` (кто что решил). Задача с полем `answer` проверяется сайтом; без него — показать решение и «решил сам / не решил».

**Spec:** `docs/superpowers/specs/2026-12-20-kuanysh-math-design.md`

## Global Constraints

- Темы (id): `div`, `primes`, `gcd`, `mod`, `fermat`, `crt`, `dioph`, `val`, `qr`, `misc`.
- Классы 7–11; фильтр «класс N» показывает всё с `grade <= N`.
- Каждая задача: `source` (название олимпиады, год, этап/тур, номер) и `url` (файл-источник).
- Тексты: `{ru, en, kk}`; нет перевода → русский. Формулы в `$…$` (KaTeX).
- Очки за задачу = 10 × `level` (1–3); «не решил» — 0 очков, «решил» — запись в `solves`.

## Review Focus

1. Задача без `answer` → нет поля ввода, только «Показать решение» и самооценка. (тест `proof-task`)
2. Ответ с пробелами/запятой («1 024», «2,5») сравнивается нормализованно. (тест `answer-normalize`)
3. Повторная отметка не плодит записи и не даёт очки второй раз (upsert по `(user_id, problem_id)`). (тест `resolve-twice`)
4. Нет `content/*.json` (сеть) → понятная ошибка, а не пустой экран. (тест `content-error`)
5. Язык kk без перевода решения → русский текст решения. (тест `kk-fallback`)

---

### Task 1: Таблица `solves`
**Files:** `sql/stage2.sql`
- `solves(user_id uuid → profiles, problem_id text, status text check in ('solved','failed'), via text check in ('answer','self'), points int, updated_at, primary key(user_id, problem_id))`; RLS: свои строки — select/insert/update; все вошедшие — select (для рейтинга этапа 3).
- [ ] Применить через `apply_migration`, проверить `\d`-запросом.

### Task 2: Интерфейс теории и задач
**Files:** `index.html`, `test/stage2.test.js`, `content/topics.json`, `content/theorems.json`, `content/problems.json` (сначала тестовые 3–5 записей)
- Produces: `loadContent() → {topics, theorems, problems}` (кэш), `tx(obj) → string` (текст на текущем языке с откатом на ru), `checkAnswer(input, answer) → bool`, `markSolve(problemId, status, via)`.
- Маршруты: `#theory`, `#theory?id=<id>`, `#tasks`, `#tasks?id=<id>`; фильтры темы и класса в `localStorage['km_filter']`.
- [ ] Тесты Review Focus 1–5 + открытие теоремы, фильтр по классу → RED → реализация → GREEN.

### Task 3: Теоремы
**Files:** `content/theorems.json` — 40 теорем по 10 темам: `{id, topic, grade, title{}, statement{}, explain{}, example{}}`.
- [ ] Проверка: скрипт `test/content.test.js` — все поля на трёх языках, темы существуют, `$` парные.

### Task 4: Задачи
**Files:** `content/problems.json` — ≈150 задач `{id, topic, grade, level, source, url, text{}, answer?, solution{}, theorems[]}`.
- Источники: архив олимпиады Эйлера (matol.ru/archives.php), Республиканская олимпиада и юниорская (daryn.kz/respa-kz, /resp-junior-olimpiad-kz).
- [ ] `test/content.test.js` проверяет и задачи: ссылки на теоремы существуют, у каждой `source` и `url`.
