"""Собирает gen/probs_*.py (списки P) в content/problems.json. python3 -I build_problems.py OUT"""
import glob, json, sys, os, importlib.util
allp = []
for f in sorted(glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'probs_*.py'))):
    spec = importlib.util.spec_from_file_location(os.path.basename(f)[:-3], f); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    allp += m.P
for p in allp:
    for k in ('text', 'solution'):
        if isinstance(p.get(k), (tuple, list)): p[k] = dict(zip(('ru', 'en', 'kk'), p[k]))
json.dump(allp, open(sys.argv[1], 'w'), ensure_ascii=False, indent=1)
print(len(allp), 'problems')
