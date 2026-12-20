"""Режет тексты решений олимпиады Эйлера на задачи и отбирает теорию чисел. Запуск: python3 -I split.py EU_DIR OUT_JSON"""
import re, sys, json, os, glob

NT = re.compile(r'дел[иея]т|делим|кратн|натуральн|цел(ое|ых|ые|ым)|прост(ое|ых|ые|ым)|остат|НОД|НОК|цифр|делител|чётн|четн|степен|квадрат(ом|а|ов)? (целого|натурал)|точн(ый|ым) квадрат', re.I)
GEO = re.compile(r'треугольн|окружн|угол|углы|биссектр|медиан|отрез(ок|ка)|прям(ая|ую|ой)|четырёхуг|четырехуг|параллелог|клетч|клеток|клетки|доск|шахмат|рыцар|лжец|граф|город(а|ов)|дорог|турнир|фишк|ладь|ферз|король|монет|карточ|игр(а|у|ок)|ход(ит|ов)|хорд|ромб|квадрат [A-Z]|многоугольн|вершин', re.I)

def meta(fn):
    b = os.path.basename(fn)
    m = re.search(r'Disttur(\d)_(\d+)', b)
    if m: return dict(stage=f'дистанционный тур {m.group(1)}', year=2000 + int(m.group(2)), level=1)
    m = re.search(r'3etap(\d{4})', b)
    if m: return dict(stage='заключительный этап', year=int(m.group(1)), level=3)
    m = re.search(r'(20\d\d)_?2_?etap|klass(20\d\d)', b)
    if m: return dict(stage='региональный этап', year=int(m.group(1) or m.group(2)), level=2)
    m = re.search(r'Euler(20\d\d)_reg', b)
    if m: return dict(stage='региональный этап', year=int(m.group(1)), level=2)
    m = re.search(r'Euler(\d+)_reg', b)
    if m: return dict(stage='региональный этап', year=2007 + int(m.group(1)), level=2)
    m = re.search(r'Euler_reg_(\d\d)-(\d\d)', b)
    if m: return dict(stage='региональный этап', year=2000 + int(m.group(2)), level=2)
    return dict(stage='?', year=0, level=2)

out = []
for fn in sorted(glob.glob(os.path.join(sys.argv[1], '*.txt'))):
    if fn.endswith('list.txt'): continue
    s = open(fn, encoding='utf-8', errors='ignore').read().replace('\f', '\n')
    day = re.search(r'day[_ ]?(\d)', fn)
    chunks = re.split(r'\n\s*(\d{1,2})\.\s+(?=[А-ЯЁA-Z«(])', '\n' + s)
    seen = set()
    for i in range(1, len(chunks) - 1, 2):
        n, body = int(chunks[i]), chunks[i + 1]
        if n in seen or n > 12: continue
        seen.add(n)
        m = re.search(r'(Ответ\.?|Решение\.?|Первое решение|Решение\s*1)', body)
        stmt = body[:m.start()] if m else body[:600]
        stmt = re.sub(r'\s+', ' ', stmt).strip()
        ans = re.search(r'Ответ\.?\s*(.{1,160}?)(?:Решение|Первое решение|\n)', body)
        if len(stmt) < 25: continue
        if not NT.search(stmt) or GEO.search(stmt): continue
        md = meta(fn)
        url = 'https://matol.ru/files/' + os.path.basename(fn)[:-4] + '.pdf'
        out.append(dict(file=os.path.basename(fn), url=url, n=n, day=int(day.group(1)) if day else None, **md,
                        stmt=stmt, ans=re.sub(r'\s+', ' ', ans.group(1)).strip() if ans else None,
                        sol=re.sub(r'\s+', ' ', body[m.start():] if m else '').strip()[:2500]))
json.dump(out, open(sys.argv[2], 'w'), ensure_ascii=False, indent=0)
print(len(out))
