// Checks every solution shipped in the app against its tests, in JavaScript and Python.
// Also fuzzes the Boss Fights against slow, obvious solutions (tools/brute.py).   Run: node tools/verify.mjs
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
globalThis.window = globalThis; globalThis.DQ = {};
for (const f of ['js/data/weapons.js', 'js/data/missions.js', 'js/data/missions-2.js', 'js/data/missions-3.js', 'js/data/tests.js', 'js/data/bosses.js', 'js/judge.js']) vm.runInThisContext(readFileSync(join(root, f), 'utf8'), { filename: f });
const { jsHarness, PY } = DQ._harness;
const jobs = [];
for (const m of DQ.MISSIONS) {
  const spec = DQ.TESTS[m.id];
  if (!spec) { console.log('NO TESTS', m.id); process.exitCode = 1; continue; }
  jobs.push({ id: m.id, spec, code: m.steps.find((s) => s.type === 'code').code, start: DQ.missionStarter(m.steps.find((s) => s.type === 'code').code, spec) });
}
for (const b of DQ.BOSSES) jobs.push({ id: 'boss:' + b.id, spec: b.spec, code: b.code, start: DQ.bossStarter(b) });
let bad = 0;
const check = (id, lang, n, r) => { if (r.error || r.results.length !== n || r.results.some((x) => !x.ok)) { bad++; console.log('FAIL', id, lang, JSON.stringify(r).slice(0, 300)); } return Math.max(0, ...r.results.map((x) => x.ms || 0)); };
const forPy = [], slow = [];
for (const j of jobs) {
  const cases = DQ.expand(j.spec, j.code.javascript), { fn, cls, args, ret, cmp } = j.spec, spec = { fn, cls, args, ret, cmp };
  slow.push([j.id, check(j.id, 'js', cases.length, jsHarness(j.code.javascript, spec, cases))]);
  // the empty starter must load, and must not pass
  const s = jsHarness(j.start.javascript, spec, cases);
  if (s.error || s.results.every((x) => x.ok)) { bad++; console.log('STARTER', j.id, 'js', JSON.stringify(s).slice(0, 200)); }
  forPy.push({ id: j.id, code: j.code.python, start: j.start.python, spec, cases });
}
const dir = mkdtempSync(join(tmpdir(), 'arsenal-'));
writeFileSync(join(dir, 'h.py'), PY);
writeFileSync(join(dir, 'jobs.json'), JSON.stringify(forPy));
const out = JSON.parse(execFileSync('python3', [join(root, 'tools/brute.py'), dir], { encoding: 'utf8', maxBuffer: 1 << 28 }));
forPy.forEach((j, i) => {
  slow.push([j.id + ' py', check(j.id, 'python', j.cases.length, out.ref[i])]);
  const s = out.start[i]; if (s.error || s.results.every((x) => x.ok)) { bad++; console.log('STARTER', j.id, 'py', JSON.stringify(s).slice(0, 200)); }
});
let fuzz = 0;
for (const b of DQ.BOSSES) for (const { args, want, py } of out.fuzz[b.id]) {
  fuzz++;
  const r = jsHarness(b.code.javascript, { fn: b.spec.fn, args: b.spec.args }, [{ args, want }]);
  if (!r.results[0]?.ok || !py) { bad++; console.log('FUZZ', b.id, JSON.stringify(args).slice(0, 200), 'want', want, 'js', JSON.stringify(r.results), 'py ok', py); break; }
}
console.log(`${jobs.length} problems x 2 languages, ${jobs.reduce((n, j) => n + j.spec.cases.length, 0)} tests, ${fuzz} random checks: ${bad ? bad + ' FAILED' : 'all pass'}`);
console.log('slowest ms:', slow.sort((a, b) => b[1] - a[1]).slice(0, 5).map((x) => x.join(' ')).join(', '));
process.exitCode = bad ? 1 : 0;
