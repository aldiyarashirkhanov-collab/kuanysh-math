# Сборка теорем: python3 build_theorems.py ../../content
# theorems1/2 — базовые 42 теоремы (+ доказательства, ошибки, применение из deep1),
# theorems3/4 — новые теоремы сразу с этими полями. Порядок: тема, затем класс.
import json, sys
from theorems1 import TOPICS, TH
import theorems2  # noqa: F401  (дописывает TH)
from theorems3 import NEW
import theorems4  # noqa: F401  (дописывает NEW)
from deep1 import D

def build():
    base = []
    for t in TH:
        proof, mistake, uses = D[t['id']]
        base.append(dict(t, proof={'ru': proof}, mistake={'ru': mistake}, uses={'ru': uses}))
    allt = base + NEW
    ids = [t['id'] for t in allt]
    assert len(ids) == len(set(ids)), 'повтор id'
    order = {k: i for i, (k, _) in enumerate(TOPICS)}
    return sorted(allt, key=lambda t: (order[t['topic']], t['grade']))

if __name__ == '__main__':
    out = sys.argv[1]
    th = build()
    json.dump([dict(id=i, title=dict(zip(('ru', 'en', 'kk'), t))) for i, t in TOPICS],
              open(out + '/topics.json', 'w'), ensure_ascii=False, indent=1)
    json.dump(th, open(out + '/theorems.json', 'w'), ensure_ascii=False, indent=1)
    print(len(th), 'theorems')
