// The judge: runs a learner's code against tests, in a Web Worker so an endless loop can't freeze the page.
// JavaScript runs natively; Python runs on Pyodide (downloaded from a CDN the first time it's used).
// The two harnesses are also what tools/verify.mjs uses to check every solution shipped in this app.
(function () {
  const PYODIDE = 'https://cdn.jsdelivr.net/pyodide/v0.28.3/full/';

  // ── JavaScript harness (self-contained: it is turned into worker source) ──
  // spec: { fn } or { cls }, plus optional args: [types], ret: type, cmp: 'any' | 'deep-any'
  function jsHarness(code, spec, cases) {
    class TreeNode { constructor(v, l, r) { this.val = v === undefined ? 0 : v; this.left = l || null; this.right = r || null; } }
    class ListNode { constructor(v, n) { this.val = v === undefined ? 0 : v; this.next = n || null; } }
    class _Node { constructor(v, nb) { this.val = v === undefined ? 0 : v; this.neighbors = nb || []; } }
    const PQ = (sign) => class {
      constructor(key) { this.key = typeof key === 'function' ? key : (x) => x; this.h = []; }
      _lt(a, b) { return sign * (this.key(a) - this.key(b)) < 0; }
      enqueue(x) { const h = this.h; let i = h.push(x) - 1; while (i) { const p = (i - 1) >> 1; if (!this._lt(h[i], h[p])) break; [h[i], h[p]] = [h[p], h[i]]; i = p; } return this; }
      dequeue() { const h = this.h; if (!h.length) return null; const t = h[0], z = h.pop(); if (h.length) { h[0] = z; let i = 0; for (;;) { let m = i; for (const c of [2 * i + 1, 2 * i + 2]) if (c < h.length && this._lt(h[c], h[m])) m = c; if (m === i) break; [h[i], h[m]] = [h[m], h[i]]; i = m; } } return t; }
      push(x) { return this.enqueue(x); } pop() { return this.dequeue(); }
      front() { return this.h.length ? this.h[0] : null; } size() { return this.h.length; } isEmpty() { return !this.h.length; }
    };
    const toTree = (a) => { if (!a.length || a[0] === null) return null; const root = new TreeNode(a[0]), q = [root]; let i = 1; while (q.length && i < a.length) { const n = q.shift(); for (const s of ['left', 'right']) { if (i < a.length) { const v = a[i++]; if (v !== null) { n[s] = new TreeNode(v); q.push(n[s]); } } } } return root; };
    const fromTree = (r) => { const out = [], q = [r]; while (q.length) { const n = q.shift(); if (!n) { out.push(null); continue; } out.push(n.val); q.push(n.left, n.right); } while (out.length && out[out.length - 1] === null) out.pop(); return out; };
    const toCycle = ([vals, pos]) => { const ns = vals.map((v) => new ListNode(v)); ns.forEach((n, i) => { n.next = ns[i + 1] || (pos >= 0 ? ns[pos] : null); }); return ns[0] || null; };
    const toGraph = (adj) => { const ns = adj.map((_, i) => new _Node(i + 1)); adj.forEach((l, i) => { ns[i].neighbors = l.map((j) => ns[j - 1]); }); return ns[0] || null; };
    const reach = (n) => { const seen = new Map(); const go = (x) => { if (!x || seen.has(x)) return; seen.set(x, x.val); (x.neighbors || []).forEach(go); }; go(n); return seen; };
    const fromGraph = (n, orig) => { const seen = reach(n), old = reach(orig); for (const x of seen.keys()) if (old.has(x)) return 'not a deep copy: it reuses an original node'; const out = []; for (const [x, v] of seen) out[v - 1] = x.neighbors.map((y) => y.val); return out; };
    const inn = { tree: toTree, cycle: toCycle, graph: toGraph };
    const norm = (v) => {
      const key = (x) => JSON.stringify(x);
      const by = (a, b) => (key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0);
      if (spec.cmp === 'any' && Array.isArray(v)) return v.slice().sort(by);
      if (spec.cmp === 'deep-any' && Array.isArray(v)) return v.map((x) => (Array.isArray(x) ? x.slice().sort(by) : x)).sort(by);
      return v;
    };
    let logs = '';
    const say = (...a) => { if (logs.length < 2000) logs += a.map((x) => (typeof x === 'string' ? x : JSON.stringify(x))).join(' ') + '\n'; };
    const name = spec.fn || spec.cls;
    let target;
    try {
      target = new Function('TreeNode', 'ListNode', '_Node', 'MinPriorityQueue', 'MaxPriorityQueue', 'console', `${code}\n;return typeof ${name} === 'undefined' ? undefined : ${name};`)(TreeNode, ListNode, _Node, PQ(1), PQ(-1), { log: say, error: say, warn: say });
    } catch (e) { return { error: String(e), results: [], logs }; }
    if (typeof target !== 'function') return { error: `I can't find "${name}". Keep the name from the starter code.`, results: [], logs };
    const results = [];
    for (const c of cases) {
      let got, t = performance.now();
      try {
        const raw = JSON.parse(JSON.stringify(c.args));
        if (spec.cls) {
          const o = new target();
          got = raw.map(([m, ...a]) => { const r = o[m](...a); return r === undefined ? null : r; });
        } else {
          const args = raw.map((a, i) => { const k = spec.args && spec.args[i]; return k ? inn[k](a) : a; });
          got = target(...args);
          if (spec.ret === 'tree') got = fromTree(got);
          if (spec.ret === 'graph') got = fromGraph(got, args[0]);
          if (got === undefined) got = null;
        }
      } catch (e) { results.push({ ok: false, error: String(e) }); break; }
      const ok = JSON.stringify(norm(got)) === JSON.stringify(norm(c.want));
      results.push({ ok, got: c.big ? null : got, ms: Math.round(performance.now() - t) });
      if (!ok) break;
    }
    return { results, logs };
  }

  // ── Python harness ──
  const PY = `
import json, sys, io, time, traceback, contextlib
def _judge(code, spec, cases):
    ns = {}
    exec("""
import collections, heapq, math, bisect, itertools, functools
from collections import *
from typing import *
from math import inf
class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val, self.left, self.right = val, left, right
class ListNode:
    def __init__(self, x=0, next=None):
        self.val, self.next = x, next
class Node:
    def __init__(self, val=0, neighbors=None):
        self.val, self.neighbors = val, neighbors if neighbors is not None else []
""", ns)
    TreeNode, ListNode, Node = ns['TreeNode'], ns['ListNode'], ns['Node']
    def to_tree(a):
        if not a or a[0] is None: return None
        root = TreeNode(a[0]); q = [root]; i = 1
        for n in q:
            for s in ('left', 'right'):
                if i < len(a):
                    v = a[i]; i += 1
                    if v is not None:
                        k = TreeNode(v); setattr(n, s, k); q.append(k)
        return root
    def from_tree(r):
        out, q = [], [r]
        for n in q:
            if n is None: out.append(None); continue
            out.append(n.val); q += [n.left, n.right]
        while out and out[-1] is None: out.pop()
        return out
    def to_cycle(p):
        vals, pos = p; nodes = [ListNode(v) for v in vals]
        for i, n in enumerate(nodes):
            n.next = nodes[i+1] if i+1 < len(nodes) else (nodes[pos] if pos >= 0 else None)
        return nodes[0] if nodes else None
    def to_graph(adj):
        nodes = [Node(i+1) for i in range(len(adj))]
        for n, l in zip(nodes, adj): n.neighbors = [nodes[j-1] for j in l]
        return nodes[0] if nodes else None
    def reach(n):
        seen, todo = {}, [n] if n else []
        while todo:
            x = todo.pop()
            if id(x) not in seen: seen[id(x)] = x; todo += x.neighbors
        return seen
    def from_graph(n, orig):
        a, b = reach(n), reach(orig)
        if set(a) & set(b): return 'not a deep copy: it reuses an original node'
        return [[y.val for y in x.neighbors] for x in sorted(a.values(), key=lambda x: x.val)]
    conv = dict(tree=to_tree, cycle=to_cycle, graph=to_graph)
    def plain(v):
        if isinstance(v, bool) or v is None or isinstance(v, (int, str)): return v
        if isinstance(v, float): return int(v) if v == int(v) else v
        if isinstance(v, (list, tuple, set, frozenset, collections_deque)): return [plain(x) for x in v]
        return repr(v)
    def norm(v):
        v = plain(v); key = json.dumps
        if spec.get('cmp') == 'any' and isinstance(v, list): return sorted(v, key=key)
        if spec.get('cmp') == 'deep-any' and isinstance(v, list):
            return sorted([sorted(x, key=key) if isinstance(x, list) else x for x in v], key=key)
        return v
    def tidy(e):
        tb = [f for f in traceback.extract_tb(e.__traceback__) if f.filename == '<your code>']
        at = f' (line {tb[-1].lineno})' if tb else (f' (line {e.lineno})' if isinstance(e, SyntaxError) else '')
        return f'{type(e).__name__}: {e.msg if isinstance(e, SyntaxError) else e}{at}'
    out, results, error = io.StringIO(), [], None
    with contextlib.redirect_stdout(out):
        try:
            exec(compile(code, '<your code>', 'exec'), ns)
            name = spec.get('cls') or 'Solution'
            if spec.get('cls') is None and spec['fn'] in ns: target = ns[spec['fn']]
            elif name not in ns: raise NameError(f'I can\\'t find "{spec.get("cls") or spec["fn"]}". Keep the name from the starter code.')
            else: target = ns[name] if spec.get('cls') else None
        except Exception as e: error = tidy(e)
        for c in ([] if error else cases):
            t = time.perf_counter()
            try:
                raw = json.loads(json.dumps(c['args']))
                if spec.get('cls'):
                    o = target(); got = [getattr(o, m)(*a) for m, *a in raw]
                else:
                    types = spec.get('args') or []
                    args = [conv[types[i]](a) if i < len(types) and types[i] else a for i, a in enumerate(raw)]
                    f = target or getattr(ns['Solution'](), spec['fn'])
                    got = f(*args)
                    if spec.get('ret') == 'tree': got = from_tree(got)
                    if spec.get('ret') == 'graph': got = from_graph(got, args[0])
            except Exception as e:
                results.append(dict(ok=False, error=tidy(e))); break
            ok = json.dumps(norm(got)) == json.dumps(norm(c['want']))
            results.append(dict(ok=ok, got=None if c.get('big') else plain(got), ms=round((time.perf_counter() - t) * 1000)))
            if not ok: break
    return json.dumps(dict(results=results, error=error, logs=out.getvalue()[:2000]))
from collections import deque as collections_deque
def _judge_json(code, spec, cases):  # JSON, so null arrives as None (Pyodide's own conversion gives jsnull)
    return _judge(code, json.loads(spec), json.loads(cases))
`;

  const blobWorker = (src) => new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
  let py = null; // kept alive between runs: starting Python takes a few seconds
  const pyWorker = () => blobWorker(`importScripts('${PYODIDE}pyodide.js');
    const up = loadPyodide({ indexURL: '${PYODIDE}' }).then((p) => { p.runPython(${JSON.stringify(PY)}); postMessage({ ready: true }); return p; });
    up.catch((e) => postMessage({ fail: String(e) }));
    onmessage = async (e) => { const p = await up; postMessage(JSON.parse(p.globals.get('_judge_json')(e.data.code, JSON.stringify(e.data.spec), JSON.stringify(e.data.cases)))); };`);

  // Cases may be generated ("big" ones); their answer comes from the verified reference solution.
  DQ.expand = (spec, refJs) => spec.cases.map((c) => {
    const args = c.gen ? c.gen() : c.args;
    if ('want' in c) return { args, want: c.want, big: !!c.gen };
    return { args, big: true, want: new Function(`${refJs}\n;return ${spec.fn};`)()(...JSON.parse(JSON.stringify(args))) };
  });

  DQ.judge = (lang, code, spec, cases, onStatus = () => {}) => new Promise((done) => {
    const plain = { fn: spec.fn, cls: spec.cls, args: spec.args, ret: spec.ret, cmp: spec.cmp };
    Object.keys(plain).forEach((k) => plain[k] === undefined && delete plain[k]);
    const isPy = lang === 'python', limit = isPy ? 10000 : 4000;
    let w, timer;
    const finish = (r) => { clearTimeout(timer); if (!isPy) w.terminate(); done(r); };
    const kill = (r) => { w.terminate(); if (isPy) py = null; finish(r); };
    const start = () => {
      onStatus('Running tests…');
      timer = setTimeout(() => kill({ results: [], timeout: limit / 1000 }), limit);
      w.postMessage({ code, spec: plain, cases });
    };
    const down = (msg) => kill({ results: [], error: msg });
    if (isPy) {
      if (!py) { py = { w: pyWorker(), ready: false }; onStatus('Starting Python (first time downloads about 10 MB)…'); }
      w = py.w;
      const mine = py;
      w.onmessage = (e) => { if (e.data.ready) { mine.ready = true; start(); } else if (e.data.fail) down('Python could not start. Check your connection, or switch to JavaScript.'); else finish(e.data); };
      w.onerror = () => down('Python could not start. Check your connection, or switch to JavaScript.');
      if (py.ready) start();
    } else {
      w = blobWorker(`const run = ${jsHarness.toString()}; onmessage = (e) => { let r; try { r = run(e.data.code, e.data.spec, e.data.cases); postMessage(r); } catch (x) { postMessage({ results: [], error: String(x) }); } };`);
      w.onmessage = (e) => finish(e.data);
      w.onerror = (e) => down(e.message);
      start();
    }
  });
  DQ._harness = { jsHarness, PY };
})();
