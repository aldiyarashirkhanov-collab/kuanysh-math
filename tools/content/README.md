# Исходники контента

- Теоремы: `theorems1.py`, `theorems2.py` (базовые 42, функция `T`), `deep1.py` (для них доказательство/типичная ошибка/когда применять, по-русски), `theorems3.py`, `theorems4.py` (новые, функция `N` — сразу со всеми полями).
  Сборка: `python3 build_theorems.py ../../content` пишет `topics.json` и `theorems.json` (порядок: тема, затем класс).
  Поля `proof` (шаги — с новой строки), `mistake`, `uses` пока только `ru`; на en/kk сайт помечает «(на русском)».
- `probs_NN.py` (партии задач) → `python3 build_problems.py ../../content/problems.json`.
- `split.py` — нарезка текстов решений олимпиады Эйлера (pdftotext) на задачи и отбор теории чисел.
- Проверка: `node test/content.test.js`.
