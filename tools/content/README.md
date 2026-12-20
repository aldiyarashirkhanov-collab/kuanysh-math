# Исходники контента

- `theorems1.py`, `theorems2.py` → `python3 theorems2.py ../../content` пишет `topics.json` и `theorems.json`.
- `probs_NN.py` (партии задач) → `python3 build_problems.py ../../content/problems.json`.
- `split.py` — нарезка текстов решений олимпиады Эйлера (pdftotext) на задачи и отбор теории чисел.
- Проверка: `node test/content.test.js`.
