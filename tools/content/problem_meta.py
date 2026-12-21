"""Печатает SQL для public.problem_meta из content/problems.json.
python3 tools/content/problem_meta.py > /tmp/pm.sql  — затем выполнить в Supabase (execute_sql)."""
import json, sys, pathlib
root = pathlib.Path(__file__).resolve().parents[2]
P = json.load(open(root / 'content' / 'problems.json', encoding='utf-8'))
rows = ',\n'.join(f"('{p['id']}', {int(p['level'])})" for p in P)
print(f"insert into public.problem_meta (id, level) values\n{rows}\n"
      "on conflict (id) do update set level = excluded.level;")
