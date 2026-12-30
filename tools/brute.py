"""Runs the Python solutions, and compares each Boss Fight with a slow, obvious solution on random small inputs."""
import json, random, sys, os, itertools
d = sys.argv[1]
exec(open(os.path.join(d, 'h.py')).read())
jobs = json.load(open(os.path.join(d, 'jobs.json')))
run = lambda code, spec, cases: json.loads(_judge(code, {k: v for k, v in spec.items() if v is not None}, cases))
R = random.Random(1); ri = R.randint
runs = lambda a: [a[i:j] for i in range(len(a)) for j in range(i + 1, len(a) + 1)]

def lanterns(l, k): return max([len(r) for r in runs(l) if r.count(0) <= k] or [0])
def piggy(m): return sum(sum(r) == 0 for r in runs(m))
def printers(s, p):
    t = 1
    while sum(t // x for x in s) < p: t += 1
    return t
def rooftops(h):
    out = []
    for i in range(len(h)):
        c = 0
        for x in h[i+1:]:
            c += 1
            if x >= h[i]: break
        out.append(c)
    return out
def trail(e): return max(sum(x for x, t in zip(e, p) if t) for p in itertools.product([0, 1], repeat=len(e)) if all(a or b for a, b in zip(p, p[1:])))
def firebreak(f):   # minute-by-minute simulation: fire spreads, then you must stand on ground that isn't burning
    H, W = len(f), len(f[0]); cells = {(r, c): f[r][c] for r in range(H) for c in range(W)}
    at = lambda ch: {p for p, v in cells.items() if v == ch}
    near = lambda s: {(r+a, c+b) for r, c in s for a, b in ((0,1),(1,0),(0,-1),(-1,0)) if cells.get((r+a, c+b), '#') != '#'}
    you, fire, (end,) = at('S'), at('F'), at('E')
    for m in range(1, H * W + 2):
        fire |= near(fire); you = near(you) - fire
        if end in you: return m
    return -1
def boats(b): return max([sum(s <= t < e for s, e in b) for t in range(30)] or [0])
def castle(days, rules):
    fin = {}
    for _ in days:
        for i in range(len(days)):
            if i not in fin and all(a in fin for a, b in rules if b == i): fin[i] = days[i] + max([fin[a] for a, b in rules if b == i] or [0])
    return max(fin.values()) if len(fin) == len(days) else -1
def voucher(n, roads, s, g):
    best = [-1]
    def go(u, seen, tolls):
        if u == g:
            c = sum(tolls) - max(tolls or [0]); best[0] = c if best[0] < 0 else min(best[0], c); return
        for a, b, t in roads:
            for x, y in ((a, b), (b, a)):
                if x == u and y not in seen: go(y, seen | {y}, tolls + [t])
    go(s, {s}, []); return best[0]
def boss_tree(a):
    kids = {}; q = [0] if a else []; i = 1
    for n in q:
        kids[n] = []
        for _ in range(2):
            if i < len(a):
                if a[i] is not None: kids[n].append(i); q.append(i)
                i += 1
    below = lambda n: [x for k in kids[n] for x in [a[k]] + below(k)]
    return sum(bool(b) and a[n] <= sum(b) / len(b) for n in kids for b in [below(n)])
def bridge(n, br):
    if n == 1: return 0
    for day in sorted({b[0] for b in br}):
        seen = {0}
        for _ in range(n):
            for d2, a, b in br:
                if d2 <= day and (a in seen or b in seen): seen |= {a, b}
        if len(seen) == n: return day
    return -1
def nick(ns): return [next((x[:i] for i in range(1, len(x) + 1) if sum(y.startswith(x[:i]) for y in ns) == 1), x) for x in ns]

def forest():
    H, W = ri(1, 5), ri(2, 5); g = [R.choice('....#F') for _ in range(H * W)]
    s, e = R.sample(range(H * W), 2); g[s], g[e] = 'S', 'E'
    return [''.join(g[r*W:r*W+W]) for r in range(H)]
def tree():
    a, open_ = [ri(1, 9)], 1
    while open_ and len(a) < 14:
        open_ -= 1
        for _ in range(2):
            v = ri(1, 9) if R.random() < .6 else None; a.append(v); open_ += v is not None
    while a[-1] is None: a.pop()
    return a
L = lambda lo, hi, a, b: [ri(a, b) for _ in range(ri(lo, hi))]
def sp():
    n = ri(1, 6); return [n, [[ri(0, n-1), ri(0, n-1), ri(0, 9)] for _ in range(ri(0, 9))], ri(0, n-1), ri(0, n-1)]
def br():
    n = ri(1, 6); return [n, [[ri(1, 9), ri(0, n-1), ri(0, n-1)] for _ in range(ri(0, 10))]]
def ca():
    n = ri(1, 6); return [L(n, n, 1, 9), [[ri(0, n-1), ri(0, n-1)] if R.random() < .1 else sorted(R.sample(range(n), 2)) for _ in range(ri(0, 6)) if n > 1]]
def bo(): return [[[s, s + ri(1, 8)] for s in L(0, 8, 0, 20)]]
FUZZ = {'lanterns': (lanterns, lambda: [L(1, 10, 0, 1), ri(0, 4)]), 'piggy': (piggy, lambda: [L(1, 10, -3, 3)]), 'printers': (printers, lambda: [L(1, 4, 1, 9), ri(1, 12)]),
  'rooftops': (rooftops, lambda: [L(1, 10, 1, 5)]), 'trail': (trail, lambda: [L(1, 9, -9, 9)]), 'firebreak': (firebreak, lambda: [forest()]), 'boats': (boats, bo), 'castle': (castle, ca),
  'voucher': (voucher, sp), 'boss-tree': (boss_tree, lambda: [tree()]), 'islands-bridge': (bridge, br), 'nicknames': (nick, lambda: [list({''.join(R.choice('ab') for _ in range(ri(1, 5))) for _ in range(ri(1, 7))})])}
code = {j['id'][5:]: j for j in jobs if j['id'].startswith('boss:')}
fuzz = {}
for k, (slow, make) in FUZZ.items():
    fuzz[k] = []
    for _ in range(400):
        a = make(); w = slow(*json.loads(json.dumps(a)))
        fuzz[k].append(dict(args=a, want=w, py=run(code[k]['code'], code[k]['spec'], [dict(args=a, want=w)])['results'][0]['ok']))
print(json.dumps(dict(ref=[run(j['code'], j['spec'], j['cases']) for j in jobs], start=[run(j['start'], j['spec'], j['cases']) for j in jobs], fuzz=fuzz)))
