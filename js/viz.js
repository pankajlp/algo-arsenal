// Step-through visualizers. Each one turns an algorithm into "frames" (snapshots + a sentence),
// so you can watch, pause and rewind the thinking — not just the result.
(function () {
  const { el, svg, esc } = DQ;
  const V = (DQ.VIZ = {});
  // Group colors (islands, union-find clans) cycle through the site palette; always mixed into the panel so text stays readable.
  const CLAN = ['#31AAA9', '#A82020', '#D19A2E', '#1E8786', '#DB6A5E', '#6C1A1A'];
  const clanFill = (k, pct = 45) => `color-mix(in srgb, ${CLAN[k % CLAN.length]} ${pct}%, var(--panel))`;

  const nums = (s) => String(s).split(/[\s,]+/).filter(Boolean).map(Number).filter((n) => !Number.isNaN(n));
  const cap = (arr, n, what) => { if (arr.length > n) throw new Error(`Keep ${what} to ${n} items or fewer so it fits on screen.`); return arr; };

  // A row of boxes with index above, markers below.
  function row(values, { cls = () => '', marks = () => [], sub, idx = true, label } = {}) {
    const r = el('div', { class: 'vrow' });
    if (label) r.append(el('div', { class: 'vlabel' }, label));
    values.forEach((v, i) => {
      const w = el('div', { class: 'vcol' });
      if (idx) w.append(el('div', { class: 'vidx' }, i));
      w.append(el('div', { class: 'vcell ' + (cls(i) || '') }, v));
      if (sub) w.append(el('div', { class: 'vsub' }, sub(i) ?? ''));
      w.append(el('div', { class: 'vmarks' }, ...marks(i).map((m) => el('span', { class: 'vmark' }, m))));
      r.append(w);
    });
    return r;
  }
  const stats = (...pairs) => el('div', { class: 'vstats' }, ...pairs.filter(Boolean).map(([k, v, c]) => el('div', { class: 'vstat ' + (c || '') }, el('span', null, k), el('b', { html: String(v) }))));
  const table = (title, entries, hot) => el('div', { class: 'vtable' }, el('div', { class: 'vtable-h' }, title),
    entries.length ? entries.map(([k, v]) => el('div', { class: 'vtable-r' + (hot != null && String(k) === String(hot) ? ' hot' : '') }, el('span', null, k), el('span', null, '→'), el('span', null, v)))
      : el('div', { class: 'vtable-empty' }, '(empty)'));
  const bars = (values, { cls = () => '', top = () => '', bottom = (i) => i } = {}) => {
    const max = Math.max(1, ...values.map(Math.abs));
    return el('div', { class: 'vbars' }, values.map((v, i) => el('div', { class: 'vbar-col' },
      el('div', { class: 'vbar-top' }, top(i) ?? ''),
      el('div', { class: 'vbar ' + (cls(i) || ''), style: { height: Math.max(8, (Math.abs(v) / max) * 150) + 'px' } }, el('span', null, v)),
      el('div', { class: 'vidx' }, bottom(i)))));
  };

  // ───────── Fists: every pair
  V.pairs = {
    title: '👊 Fists — check every pair',
    inputs: [['nums', 'nums', 'nums'], ['target', 'target', 'num']],
    frames({ nums: a, target: t }) {
      cap(a, 12, 'nums');
      const F = []; let checks = 0;
      for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) {
        checks++;
        const s = a[i] + a[j];
        if (s === t) {
          F.push({ i, j, checks, hit: true, msg: `nums[${i}] + nums[${j}] = ${a[i]} + ${a[j]} = <b>${s}</b> 🎯 Found after <b>${checks}</b> checks. With 10,000 numbers the fists could need ~50,000,000.` });
          return F;
        }
        F.push({ i, j, checks, msg: `nums[${i}] + nums[${j}] = ${a[i]} + ${a[j]} = ${s} ≠ ${t}. Next pair…` });
      }
      F.push({ i: -1, j: -1, checks, msg: `No pair found after ${checks} checks.` });
      return F;
    },
    render(f, { nums: a }) {
      return el('div', null,
        row(a, { cls: (k) => (f.hit && (k === f.i || k === f.j) ? 'hit' : k === f.i ? 'cur' : k === f.j ? 'cur2' : ''), marks: (k) => [k === f.i && 'i', k === f.j && 'j'].filter(Boolean) }),
        stats(['checks so far', f.checks, 'warn']));
    },
  };

  // ───────── Radar: Two Sum
  V.twosum = {
    title: '📡 Radar — Two Sum with a hash map',
    inputs: [['nums', 'nums', 'nums'], ['target', 'target', 'num']],
    frames({ nums: a, target: t }) {
      cap(a, 14, 'nums');
      const F = [], map = new Map();
      F.push({ i: -1, map: [], msg: 'The radar (hash map) starts empty. We walk the array <b>once</b>.' });
      for (let i = 0; i < a.length; i++) {
        const need = t - a[i];
        F.push({ i, map: [...map], need, msg: `Stand on <b>nums[${i}] = ${a[i]}</b>. Its partner must be ${t} − ${a[i]} = <b>${need}</b>. Is ${need} on the radar?` });
        if (map.has(need)) {
          F.push({ i, j: map.get(need), map: [...map], need, hit: true, msg: `🎯 Yes! ${need} was seen at index ${map.get(need)}. Answer <b>[${map.get(need)}, ${i}]</b> after only ${i + 1} steps.` });
          return F;
        }
        map.set(a[i], i);
        F.push({ i, map: [...map], added: a[i], msg: `Not on the radar. Record <b>${a[i]} → ${i}</b> and move on.` });
      }
      F.push({ i: -1, map: [...map], msg: 'Walked the whole array — no pair.' });
      return F;
    },
    render(f, { nums: a }) {
      return el('div', { class: 'vsplit' },
        el('div', null, row(a, { cls: (k) => (f.hit && (k === f.i || k === f.j) ? 'hit' : k === f.i ? 'cur' : k < f.i ? 'seen' : ''), marks: (k) => [k === f.i && 'i'].filter(Boolean) }),
          f.need != null ? stats(['looking for', f.need, f.hit ? 'good' : '']) : ''),
        table('📡 radar: value → index', f.map, f.hit ? f.need : f.added));
    },
  };

  // ───────── Knife: stock
  V.stock = {
    title: '🔪 Knife — one pass, carry the cheapest price',
    inputs: [['prices', 'prices', 'nums']],
    frames({ prices: p }) {
      cap(p, 16, 'prices');
      const F = []; let min = Infinity, minI = -1, best = 0, bb = -1, bs = -1;
      for (let d = 0; d < p.length; d++) {
        const profit = minI < 0 ? 0 : p[d] - min;
        let m = `Day ${d}, price <b>${p[d]}</b>. `;
        if (minI >= 0) m += `Sell today? ${p[d]} − ${min} = ${profit}. `;
        if (profit > best) { best = profit; bb = minI; bs = d; m += `🎉 New best profit <b>${best}</b>! `; }
        if (p[d] < min) { min = p[d]; minI = d; m += `Cheapest so far → remember <b>${min}</b>.`; }
        F.push({ d, min, minI, best, bb, bs, msg: m });
      }
      F.push({ d: -1, min, minI, best, bb, bs, msg: `Done in one pass. Best profit = <b>${best}</b>${best ? ` (buy day ${bb}, sell day ${bs})` : ' — never trade'}.` });
      return F;
    },
    render(f, { prices: p }) {
      return el('div', null,
        bars(p, { cls: (k) => (k === f.d ? 'cur' : k === f.bb ? 'buy' : k === f.bs ? 'sell' : k === f.minI ? 'min' : ''), top: (k) => (k === f.bb ? 'BUY' : k === f.bs ? 'SELL' : k === f.minI ? 'min' : '') }),
        stats(['cheapest so far', f.min === Infinity ? '—' : f.min], ['best profit', f.best, 'good']));
    },
  };

  // ───────── Pincer
  V.pincer = {
    title: '🗜️ Pincer — squeeze a sorted array',
    inputs: [['nums', 'sorted nums', 'nums'], ['target', 'target', 'num']],
    frames({ nums: a, target: t }) {
      cap(a, 16, 'nums');
      const F = []; let L = 0, R = a.length - 1, steps = 0;
      while (L < R) {
        const s = a[L] + a[R]; steps++;
        if (s === t) { F.push({ L, R, s, hit: true, msg: `${a[L]} + ${a[R]} = <b>${s}</b> 🎯 Found in ${steps} steps → indices [${L}, ${R}] (1-based [${L + 1}, ${R + 1}]).` }); return F; }
        if (s < t) { F.push({ L, R, s, msg: `${a[L]} + ${a[R]} = ${s} < ${t}. Too small. Even the biggest partner can't save <b>${a[L]}</b> → drop it, L++.` }); L++; }
        else { F.push({ L, R, s, msg: `${a[L]} + ${a[R]} = ${s} > ${t}. Too big. Even the smallest partner is too much for <b>${a[R]}</b> → drop it, R−−.` }); R--; }
      }
      F.push({ L, R, msg: 'Pointers met — no pair exists.' });
      return F;
    },
    render(f, { nums: a }) {
      return el('div', null,
        row(a, { cls: (k) => (f.hit && (k === f.L || k === f.R) ? 'hit' : k < f.L || k > f.R ? 'dead' : k === f.L ? 'cur' : k === f.R ? 'cur2' : ''), marks: (k) => [k === f.L && 'L', k === f.R && 'R'].filter(Boolean) }),
        f.s != null ? stats(['sum', f.s, f.hit ? 'good' : '']) : '');
    },
  };

  // ───────── Scope: longest substring w/o repeats
  V.window = {
    title: '🔭 Scope — longest substring without repeats',
    inputs: [['s', 'string', 'str']],
    frames({ s }) {
      cap([...s], 18, 'the string');
      const F = [], seen = new Set(); let l = 0, best = 0, bl = 0, br = -1;
      for (let r = 0; r < s.length; r++) {
        const c = s[r];
        F.push({ l, r, set: [...seen], best, bl, br, look: true, msg: `Head moves to <b>'${esc(c)}'</b>. Already inside the window?` });
        while (seen.has(c)) {
          F.push({ l, r, set: [...seen], best, bl, br, dup: c, msg: `Yes — duplicate <b>'${esc(c)}'</b>! Tail drops <b>'${esc(s[l])}'</b> and moves forward.` });
          seen.delete(s[l]); l++;
        }
        seen.add(c);
        if (r - l + 1 > best) { best = r - l + 1; bl = l; br = r; }
        F.push({ l, r, set: [...seen], best, bl, br, msg: `Window "<b>${esc(s.slice(l, r + 1))}</b>" is clean (length ${r - l + 1}). Best so far: ${best}.` });
      }
      F.push({ l, r: s.length - 1, set: [...seen], best, bl, br, done: true, msg: `Done. Longest = <b>${best}</b> ("${esc(s.slice(bl, br + 1))}"). Each letter entered once and left at most once → O(n).` });
      return F;
    },
    render(f, { s }) {
      return el('div', null,
        row([...s], { cls: (k) => {
          if (f.done) return k >= f.bl && k <= f.br ? 'hit' : '';
          if (f.dup && k >= f.l && k < f.r && s[k] === f.dup) return 'bad';
          if (k === f.r) return 'cur';
          return k >= f.l && k < f.r ? 'win' : k < f.l ? 'dead' : '';
        }, marks: (k) => [k === f.l && !f.done && 'L', k === f.r && !f.done && 'R'].filter(Boolean) }),
        stats(['in window', f.set.length ? f.set.map(esc).join(' ') : '∅'], ['best', f.best, 'good']));
    },
  };

  // ───────── Sniper: binary search
  V.bsearch = {
    title: '🎯 Sniper — binary search',
    inputs: [['nums', 'sorted nums', 'nums'], ['target', 'target', 'num']],
    frames({ nums: a, target: t }) {
      cap(a, 20, 'nums');
      const F = []; let lo = 0, hi = a.length - 1, shots = 0;
      while (lo <= hi) {
        const mid = (lo + hi) >> 1; shots++;
        if (a[mid] === t) { F.push({ lo, hi, mid, shots, hit: true, msg: `Shot ${shots}: nums[${mid}] = <b>${a[mid]}</b> 🎯 Hit! A linear scan would have needed ${mid + 1} looks.` }); return F; }
        if (a[mid] < t) { F.push({ lo, hi, mid, shots, msg: `Shot ${shots}: nums[${mid}] = ${a[mid]} < ${t}. Everything left of mid is even smaller → <b>eliminate the left half</b>.` }); lo = mid + 1; }
        else { F.push({ lo, hi, mid, shots, msg: `Shot ${shots}: nums[${mid}] = ${a[mid]} > ${t}. Everything right of mid is even bigger → <b>eliminate the right half</b>.` }); hi = mid - 1; }
      }
      F.push({ lo, hi, mid: -1, shots, msg: `Search space is empty: ${t} isn't here. It would be inserted at index ${lo}.` });
      return F;
    },
    render(f, { nums: a }) {
      return el('div', null,
        row(a, { cls: (k) => (f.hit && k === f.mid ? 'hit' : k === f.mid ? 'cur' : k < f.lo || k > f.hi ? 'dead' : 'win'), marks: (k) => [k === f.lo && 'lo', k === f.mid && 'mid', k === f.hi && 'hi'].filter(Boolean) }),
        stats(['shots', f.shots], ['max shots ever', Math.ceil(Math.log2(a.length + 1))], ['alive', Math.max(0, f.hi - f.lo + 1)]));
    },
  };

  // ───────── Sniper on the answer: Koko
  V.koko = {
    title: '🎯 Sniper on the answer — Koko\'s speed',
    inputs: [['piles', 'piles', 'nums'], ['h', 'hours h', 'num']],
    frames({ piles, h }) {
      cap(piles, 8, 'piles');
      const max = Math.max(...piles);
      if (max > 40) throw new Error('Keep piles ≤ 40 bananas so every speed fits on screen.');
      if (h < piles.length) throw new Error('h must be at least the number of piles.');
      const st = Array(max + 1).fill('');
      const F = []; let lo = 1, hi = max;
      F.push({ lo, hi, st: st.slice(), msg: `Possible speeds: 1 … ${max} (eating faster than the biggest pile is pointless). Bigger speed never hurts → ✗✗✗✓✓✓.` });
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        const parts = piles.map((p) => Math.ceil(p / mid)), hours = parts.reduce((x, y) => x + y, 0);
        const ok = hours <= h;
        if (ok) for (let k = mid; k <= max; k++) st[k] = 'ok'; else for (let k = 1; k <= mid; k++) st[k] = 'bad';
        F.push({ lo, hi, mid, parts, hours, ok, st: st.slice(), msg: `Try speed <b>${mid}</b>: ${parts.join(' + ')} = <b>${hours}h</b> ${ok ? `≤ ${h} ✓ — works, so every faster speed works too. Look LEFT for slower: hi = ${mid}.` : `> ${h} ✗ — too slow, and so is everything slower. Go RIGHT: lo = ${mid + 1}.`}` });
        if (ok) hi = mid; else lo = mid + 1;
      }
      st[lo] = 'hit';
      F.push({ lo, hi, mid: lo, st: st.slice(), done: true, msg: `lo = hi = <b>${lo}</b> — the slowest speed that works, found with ${F.length - 1} checks. If piles held 10⁹ bananas, the sniper would need ~30 checks; trying speeds one by one could need a billion.` });
      return F;
    },
    render(f, { piles }) {
      const speeds = f.st.slice(1);
      return el('div', null,
        row(piles, { idx: false, label: 'piles' }),
        row(speeds.map((_, i) => i + 1), { idx: false, label: 'speed', cls: (i) => {
          const k = i + 1;
          if (f.st[k] === 'hit') return 'hit';
          if (k === f.mid && !f.done) return 'cur';
          return f.st[k] === 'ok' ? 'okc' : f.st[k] === 'bad' ? 'badc' : k < f.lo || k > f.hi ? 'dead' : '';
        }, marks: (i) => [i + 1 === f.lo && 'lo', i + 1 === f.mid && !f.done && 'mid', i + 1 === f.hi && 'hi'].filter(Boolean) }),
        f.hours != null ? stats(['hours at speed ' + f.mid, f.hours, f.ok ? 'good' : 'bad']) : '');
    },
  };

  // ───────── Mile markers: subarray sum = k
  V.prefix = {
    title: '📏 Mile Markers + 📡 Radar — count subarrays summing to k',
    inputs: [['nums', 'nums', 'nums'], ['k', 'k', 'num']],
    frames({ nums: a, k }) {
      cap(a, 12, 'nums');
      const F = [], seen = new Map([[0, 1]]), P = []; let run = 0, count = 0;
      F.push({ i: -1, P: [], map: [...seen], count, msg: 'Radar starts with <b>{0: 1}</b> — the empty prefix, so stretches starting at index 0 count.' });
      for (let i = 0; i < a.length; i++) {
        run += a[i]; P.push(run);
        const need = run - k, c = seen.get(need) || 0;
        count += c;
        F.push({ i, P: P.slice(), map: [...seen], need, count, msg: `running = <b>${run}</b>. Need earlier prefix = ${run} − ${k} = <b>${need}</b>. Radar says it appeared <b>${c}</b> time(s) → count = ${count}.` });
        seen.set(run, (seen.get(run) || 0) + 1);
        F.push({ i, P: P.slice(), map: [...seen], added: run, count, msg: `Record prefix ${run} on the radar.` });
      }
      F.push({ i: -1, P, map: [...seen], count, msg: `Done: <b>${count}</b> subarray(s) sum to ${k}, in one pass.` });
      return F;
    },
    render(f, { nums: a }) {
      return el('div', { class: 'vsplit' },
        el('div', null,
          row(a, { label: 'nums', cls: (x) => (x === f.i ? 'cur' : x < f.i ? 'seen' : '') }),
          row(a.map((_, x) => (x < f.P.length ? f.P[x] : '')), { idx: false, label: 'running', cls: (x) => (x === f.i ? 'cur2' : '') }),
          stats(f.need != null && ['looking for', f.need], ['count', f.count, 'good'])),
        table('📡 prefix → times seen', f.map, f.need != null ? f.need : f.added));
    },
  };

  // ───────── Stack: brackets
  V.stack = {
    title: '🥞 Plate Stack — valid brackets',
    inputs: [['s', 'brackets', 'str']],
    frames({ s }) {
      cap([...s], 20, 'the string');
      const pair = { ')': '(', ']': '[', '}': '{' }, F = [], st = [];
      for (let i = 0; i < s.length; i++) {
        const c = s[i];
        if ('([{'.includes(c)) { st.push(c); F.push({ i, st: st.slice(), msg: `<b>${esc(c)}</b> opens something → push it on the stack.` }); continue; }
        if (!pair[c]) { F.push({ i, st: st.slice(), bad: true, msg: `'${esc(c)}' isn't a bracket.` }); return F; }
        if (!st.length) { F.push({ i, st: [], bad: true, msg: `<b>${esc(c)}</b> closes… but the stack is empty — nothing to close. ❌ Invalid.` }); return F; }
        const top = st.pop();
        if (top !== pair[c]) { F.push({ i, st: st.concat(top), bad: true, msg: `<b>${esc(c)}</b> must close <b>${esc(pair[c])}</b>, but the top plate is <b>${esc(top)}</b>. Crossed wires ❌ Invalid.` }); return F; }
        F.push({ i, st: st.slice(), match: true, msg: `<b>${esc(c)}</b> matches the top plate <b>${esc(top)}</b> → pop it. ✓` });
      }
      F.push({ i: -1, st: st.slice(), bad: st.length > 0, good: !st.length, msg: st.length ? `End of string but <b>${st.length}</b> plate(s) still open ❌ Invalid.` : 'End of string and the stack is empty ✅ Valid!' });
      return F;
    },
    render(f, { s }) {
      return el('div', { class: 'vsplit' },
        row([...s], { cls: (k) => (k === f.i ? (f.bad ? 'bad' : f.match ? 'hit' : 'cur') : k < f.i || f.i === -1 ? 'seen' : '') }),
        el('div', { class: 'vstack' + (f.bad ? ' bad' : f.good ? ' good' : '') }, el('div', { class: 'vtable-h' }, '🥞 stack (top ↑)'),
          f.st.length ? f.st.slice().reverse().map((c, k) => el('div', { class: 'plate' + (k === 0 ? ' top' : '') }, c)) : el('div', { class: 'vtable-empty' }, '(empty)')));
    },
  };

  // ───────── Bouncer: daily temperatures
  V.mono = {
    title: '🚪 Bouncer — next warmer day',
    inputs: [['temps', 'temperatures', 'nums']],
    frames({ temps: t }) {
      cap(t, 14, 'temperatures');
      const F = [], ans = Array(t.length).fill(0), st = [];
      for (let i = 0; i < t.length; i++) {
        F.push({ i, st: st.slice(), ans: ans.slice(), msg: `Day ${i} arrives: <b>${t[i]}°</b>. Is it warmer than whoever is waiting on top?` });
        while (st.length && t[i] > t[st[st.length - 1]]) {
          const j = st.pop(); ans[j] = i - j;
          F.push({ i, st: st.slice(), ans: ans.slice(), pop: j, msg: `${t[i]}° > ${t[j]}° → day ${j} gets its answer: waited <b>${i - j}</b> day(s). Bounced out!` });
        }
        st.push(i);
        F.push({ i, st: st.slice(), ans: ans.slice(), msg: `Day ${i} (${t[i]}°) joins the waiting line. Waiting temps (bottom→top): ${st.map((x) => t[x] + '°').join(', ')} — always decreasing.` });
      }
      F.push({ i: -1, st, ans, msg: `Done. Days still waiting never got warmer → 0. Every day was pushed once and popped at most once: O(n).` });
      return F;
    },
    render(f, { temps: t }) {
      return el('div', null,
        bars(t, { cls: (k) => (k === f.pop ? 'buy' : k === f.i ? 'cur' : f.st.includes(k) ? 'min' : ''), top: (k) => (f.st.includes(k) ? '⏳' : k === f.pop ? '✓' : '') }),
        row(f.ans, { idx: false, label: 'answer', cls: (k) => (k === f.pop ? 'hit' : '') }),
        stats(['waiting (indices)', f.st.length ? f.st.join(', ') : '∅']));
    },
  };

  // ───────── Tortoise & Hare
  V.cycle = {
    title: '🐇 Tortoise & Hare — cycle detection',
    inputs: [['vals', 'node values', 'nums'], ['pos', 'tail → index (−1 = none)', 'num']],
    frames({ vals, pos }) {
      cap(vals, 9, 'nodes');
      const n = vals.length;
      if (pos >= n) throw new Error('pos must be −1 or a valid index.');
      const next = (i) => (i == null ? null : i + 1 < n ? i + 1 : pos >= 0 ? pos : null);
      const F = []; let slow = 0, fast = 0;
      F.push({ slow, fast, msg: 'Both start at the head. 🐢 moves 1 step, 🐇 moves 2 steps.' });
      for (let step = 1; step < 60; step++) {
        if (fast == null || next(fast) == null) { F.push({ slow, fast, end: true, msg: '🐇 ran off the end (null). A straight road → <b>no cycle</b>.' }); return F; }
        slow = next(slow); fast = next(next(fast));
        if (slow === fast) { F.push({ slow, fast, meet: true, msg: `Step ${step}: they meet at node ${slow}! 🐇 lapped 🐢 → <b>cycle detected</b>.` }); return F; }
        F.push({ slow, fast, msg: `Step ${step}: 🐢 at node ${slow}, 🐇 at ${fast == null ? 'null' : 'node ' + fast}.` });
      }
      return F;
    },
    render(f, { vals, pos }) {
      const n = vals.length, W = Math.max(360, n * 80 + 40), H = 170, x = (i) => 50 + i * 80, y = 85;
      const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, class: 'vsvg' },
        svg('defs', null, svg('marker', { id: 'arr', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, svg('path', { d: 'M0,0 L10,5 L0,10 z', fill: 'var(--muted)' }))));
      for (let i = 0; i + 1 < n; i++) s.append(svg('line', { x1: x(i) + 22, y1: y, x2: x(i + 1) - 24, y2: y, stroke: 'var(--muted)', 'stroke-width': 2, 'marker-end': 'url(#arr)' }));
      if (pos >= 0) s.append(svg('path', { d: `M${x(n - 1)},${y + 22} C${x(n - 1)},${y + 75} ${x(pos)},${y + 75} ${x(pos)},${y + 24}`, fill: 'none', stroke: 'var(--accent)', 'stroke-width': 2, 'stroke-dasharray': '5 4', 'marker-end': 'url(#arr)' }));
      else s.append(svg('text', { x: x(n - 1) + 40, y: y + 5, fill: 'var(--muted)', 'font-size': 13 }, '→ null'));
      vals.forEach((v, i) => {
        const hot = f.meet && i === f.slow;
        s.append(svg('circle', { cx: x(i), cy: y, r: 22, fill: hot ? 'var(--good)' : 'var(--panel2)', stroke: i === f.slow || i === f.fast ? 'var(--accent2)' : 'var(--line)', 'stroke-width': 2 }));
        s.append(svg('text', { x: x(i), y: y + 5, 'text-anchor': 'middle', fill: 'var(--text)', 'font-size': 14, 'font-family': 'var(--mono)' }, v));
        if (i === f.slow) s.append(svg('text', { x: x(i), y: y - 32, 'text-anchor': 'middle', 'font-size': 22 }, '🐢'));
        if (i === f.fast) s.append(svg('text', { x: x(i), y: y + (pos >= 0 ? 60 : 50), 'text-anchor': 'middle', 'font-size': 22, dx: pos === i ? 18 : 0 }, '🐇'));
      });
      return el('div', { class: 'vscroll' }, s);
    },
  };

  // ───────── Ripple: islands BFS
  V.grid = {
    title: '🌊 Ripple — flood-fill islands (BFS)',
    inputs: [['grid', 'grid (rows of 0/1)', 'grid']],
    frames({ grid: g }) {
      if (g.length > 8 || g.some((r) => r.length > 10)) throw new Error('Keep the grid within 8 rows × 10 columns.');
      const R = g.length, C = Math.max(...g.map((r) => r.length));
      const id = g.map((r) => Array(C).fill(0));
      const land = (r, c) => g[r] && g[r][c] === '1';
      const F = []; let count = 0;
      const snap = (o) => F.push({ id: id.map((r) => r.slice()), count, ...o });
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
        if (!land(r, c)) continue;
        if (id[r][c]) { snap({ cur: [r, c], q: [], msg: `(${r},${c}) is land but already painted — skip. This is why we mark visited!` }); continue; }
        count++; id[r][c] = count;
        const q = [[r, c]];
        snap({ cur: [r, c], q: q.slice(), msg: `Unpainted land at (${r},${c}) → <b>island #${count}</b>! Pour paint and start the ripple.` });
        while (q.length) {
          const [i, j] = q.shift(); const added = [];
          for (const [x, y] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]])
            if (land(x, y) && !id[x][y]) { id[x][y] = count; q.push([x, y]); added.push(`(${x},${y})`); }
          snap({ cur: [i, j], q: q.slice(), msg: `Pop (${i},${j}). ${added.length ? `Paint neighbors ${added.join(' ')} and queue them.` : 'No new land neighbors.'}` });
        }
      }
      snap({ cur: null, q: [], done: true, msg: `All cells scanned. <b>${count}</b> island(s). Every cell was touched a constant number of times → O(rows × cols).` });
      return F;
    },
    render(f, { grid: g }) {
      const C = f.id[0].length;
      const box = el('div', { class: 'vgrid', style: { gridTemplateColumns: `repeat(${C}, 40px)` } });
      f.id.forEach((r, i) => r.forEach((v, j) => {
        const isLand = g[i] && g[i][j] === '1';
        const queued = f.q.some(([a, b]) => a === i && b === j);
        const cur = f.cur && f.cur[0] === i && f.cur[1] === j;
        box.append(el('div', { class: 'gcell ' + (isLand ? 'land' : 'water') + (cur ? ' cur' : '') + (queued ? ' queued' : ''), style: v ? { background: clanFill(v - 1) } : null }, v ? '#' + v : isLand ? '1' : '0'));
      }));
      return el('div', { class: 'vsplit' }, box,
        el('div', null, stats(['islands', f.count, 'good']), el('div', { class: 'vtable' }, el('div', { class: 'vtable-h' }, 'queue (front →)'), el('div', { class: 'qchips' }, f.q.length ? f.q.map(([a, b]) => el('span', { class: 'chip' }, `(${a},${b})`)) : el('span', { class: 'vtable-empty' }, '(empty)')))));
    },
  };

  // ───────── Explorer: subsets decision tree
  V.subsets = {
    title: '🧭 Explorer — the subsets decision tree',
    inputs: [['nums', 'nums (≤ 4)', 'nums']],
    frames({ nums: a }) {
      cap(a, 4, 'nums');
      const n = a.length, F = [], visited = [], res = [], path = [];
      const dfs = (d, k) => {
        visited.push(d + '-' + k);
        if (d === n) {
          res.push('[' + path.join(',') + ']');
          F.push({ cur: [d, k], visited: visited.slice(), res: res.slice(), msg: `Leaf! All decisions made → record a copy of path <b>[${path.join(', ')}]</b>. Then back up ↩.` });
          return;
        }
        F.push({ cur: [d, k], visited: visited.slice(), res: res.slice(), msg: `Deciding <b>${a[d]}</b>. path = [${path.join(', ')}]. First: take it.` });
        path.push(a[d]); dfs(d + 1, 2 * k);
        path.pop();
        F.push({ cur: [d, k], visited: visited.slice(), res: res.slice(), msg: `Back at the "${a[d]}?" fork. Un-choose ${a[d]} (pop) — now explore <b>skipping</b> it.` });
        dfs(d + 1, 2 * k + 1);
      };
      dfs(0, 0);
      F.push({ cur: null, visited: visited.slice(), res: res.slice(), msg: `Explored every path: <b>${res.length}</b> subsets = 2^${n}.` });
      return F;
    },
    render(f, { nums: a }) {
      const n = a.length, W = 680, LH = 78, H = n * LH + 60;
      const X = (d, k) => ((k + 0.5) * W) / 2 ** d, Y = (d) => 30 + d * LH;
      const label = (d, k) => { const t = []; for (let b = 0; b < d; b++) if (((k >> (d - 1 - b)) & 1) === 0) t.push(a[b]); return '{' + t.join(',') + '}'; };
      const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, class: 'vsvg' });
      const vis = new Set(f.visited);
      for (let d = 0; d < n; d++) for (let k = 0; k < 2 ** d; k++) [0, 1].forEach((b) => {
        const ck = 2 * k + b, on = vis.has(d + 1 + '-' + ck);
        s.append(svg('line', { x1: X(d, k), y1: Y(d) + 12, x2: X(d + 1, ck), y2: Y(d + 1) - 12, stroke: on ? 'var(--accent)' : 'var(--line)', 'stroke-width': on ? 2.5 : 1.5 }));
        s.append(svg('text', { x: (X(d, k) + X(d + 1, ck)) / 2 + (b ? 8 : -8), y: (Y(d) + Y(d + 1)) / 2, 'text-anchor': b ? 'start' : 'end', 'font-size': 11, fill: on ? 'var(--text)' : 'var(--muted)' }, b ? 'skip' : '+' + a[d]));
      });
      for (let d = 0; d <= n; d++) for (let k = 0; k < 2 ** d; k++) {
        const on = vis.has(d + '-' + k), cur = f.cur && f.cur[0] === d && f.cur[1] === k, leaf = d === n;
        const txt = label(d, k), w = Math.max(30, txt.length * 7.5 + 10);
        s.append(svg('rect', { x: X(d, k) - w / 2, y: Y(d) - 12, width: w, height: 24, rx: 7, fill: cur ? 'var(--accent)' : leaf && on ? 'var(--good)' : on ? 'var(--panel2)' : 'var(--bg)', stroke: on ? 'var(--accent2)' : 'var(--line)' }));
        s.append(svg('text', { x: X(d, k), y: Y(d) + 4, 'text-anchor': 'middle', 'font-size': 12, 'font-family': 'var(--mono)', fill: on || cur ? 'var(--text)' : 'var(--muted)' }, txt));
      }
      return el('div', null, el('div', { class: 'vscroll' }, s), stats(['found', f.res.length ? f.res.join(' ') : '—', 'good']));
    },
  };

  // ───────── Save points: climbing stairs
  V.stairs = {
    title: '💾 Save Points — climbing stairs',
    inputs: [['n', 'stairs n', 'num']],
    frames({ n }) {
      if (n < 1 || n > 14) throw new Error('Pick n between 1 and 14.');
      const dp = Array(n + 1).fill(null); dp[0] = 1; dp[1] = 1;
      const F = [{ i: 1, dp: dp.slice(), base: true, msg: 'Base cases: <b>1 way</b> to stand on stair 0 (do nothing), <b>1 way</b> to reach stair 1 (one hop).' }];
      for (let i = 2; i <= n; i++) {
        dp[i] = dp[i - 1] + dp[i - 2];
        F.push({ i, dp: dp.slice(), msg: `Stair ${i}: last hop came from stair ${i - 1} or ${i - 2} → ${dp[i - 1]} + ${dp[i - 2]} = <b>${dp[i]}</b>. Saved 💾 — never computed again.` });
      }
      const calls = [1, 1]; for (let i = 2; i <= n; i++) calls[i] = 1 + calls[i - 1] + calls[i - 2];
      F.push({ i: n, dp: dp.slice(), done: true, msg: `<b>${dp[n]}</b> ways to reach stair ${n}. ${n + 1} saved answers instead of ${calls[n]} calls of plain recursion (and for n = 40 that's 330 million calls).` });
      return F;
    },
    render(f) {
      return el('div', { class: 'vstairs' }, f.dp.map((v, i) => el('div', { class: 'stair ' + (i === f.i && !f.base ? (f.done ? 'hit' : 'cur') : (i === f.i - 1 || i === f.i - 2) && !f.base && !f.done ? 'src' : v != null ? 'done' : ''), style: { height: 30 + i * 14 + 'px' } },
        el('b', null, v ?? '?'), el('span', null, 'stair ' + i))));
    },
  };

  // ───────── Save points: house robber
  V.rob = {
    title: '💾 Save Points — house robber',
    inputs: [['nums', 'money per house', 'nums']],
    frames({ nums: a }) {
      cap(a, 10, 'houses');
      if (!a.length) throw new Error('Add at least one house.');
      const dp = Array(a.length).fill(null), F = [];
      dp[0] = a[0];
      F.push({ i: 0, dp: dp.slice(), msg: `House 0 alone: rob it → dp[0] = <b>${a[0]}</b>.` });
      if (a.length > 1) { dp[1] = Math.max(a[0], a[1]); F.push({ i: 1, dp: dp.slice(), msg: `Houses 0–1: can only rob one → max(${a[0]}, ${a[1]}) = <b>${dp[1]}</b>.` }); }
      for (let i = 2; i < a.length; i++) {
        const skip = dp[i - 1], take = dp[i - 2] + a[i];
        dp[i] = Math.max(skip, take);
        F.push({ i, dp: dp.slice(), skip, take, msg: `House ${i} (${a[i]}): <b>skip</b> → dp[${i - 1}] = ${skip}; <b>rob</b> → dp[${i - 2}] + ${a[i]} = ${take}. Choose ${take > skip ? 'ROB' : 'SKIP'} → dp[${i}] = <b>${dp[i]}</b>.` });
      }
      F.push({ i: a.length - 1, dp: dp.slice(), done: true, msg: `Best total = <b>${dp[a.length - 1]}</b>. Each house decided once using two saved answers → O(n).` });
      return F;
    },
    render(f, { nums: a }) {
      const i = f.i;
      return el('div', null,
        row(a.map((v) => '🏠' + v), { label: 'houses', cls: (k) => (k === i ? 'cur' : '') }),
        row(f.dp.map((v) => (v == null ? '?' : v)), { idx: false, label: 'dp (best)', cls: (k) => (f.done && k === i ? 'hit' : f.skip != null && k === i - 1 ? (f.skip >= f.take ? 'okc' : 'src') : f.skip != null && k === i - 2 ? (f.take > f.skip ? 'okc' : 'src') : k === i ? 'cur2' : '') }),
        f.skip != null ? stats(['skip', f.skip, f.skip >= f.take ? 'good' : ''], ['rob', f.take, f.take > f.skip ? 'good' : '']) : '');
    },
  };

  // ───────── Leaderboard: kth largest with a min-heap
  V.heap = {
    title: '🏆 Leaderboard — kth largest with a min-heap of size k',
    inputs: [['nums', 'nums', 'nums'], ['k', 'k', 'num']],
    frames({ nums: a, k }) {
      cap(a, 14, 'nums');
      if (k < 1 || k > a.length || k > 7) throw new Error('k must be between 1 and min(7, length).');
      const h = [], F = [];
      const up = (i) => { while (i > 0) { const p = (i - 1) >> 1; if (h[p] <= h[i]) break; [h[p], h[i]] = [h[i], h[p]]; i = p; } };
      const down = (i) => { for (;;) { let m = i; const l = 2 * i + 1, r = l + 1; if (l < h.length && h[l] < h[m]) m = l; if (r < h.length && h[r] < h[m]) m = r; if (m === i) return; [h[m], h[i]] = [h[i], h[m]]; i = m; } };
      for (let i = 0; i < a.length; i++) {
        const x = a[i];
        if (h.length < k) { h.push(x); up(h.length - 1); F.push({ i, h: h.slice(), msg: `${x} arrives — the club has a free seat (${h.length}/${k}). Join! Gatekeeper is now <b>${h[0]}</b>.` }); }
        else if (x > h[0]) { const out = h[0]; h[0] = x; down(0); F.push({ i, h: h.slice(), kicked: out, msg: `${x} > gatekeeper ${out} → <b>${out} is kicked out</b>, ${x} joins. New gatekeeper: <b>${h[0]}</b>.` }); }
        else F.push({ i, h: h.slice(), rejected: true, msg: `${x} ≤ gatekeeper ${h[0]} → not strong enough for the top ${k}. Rejected.` });
      }
      F.push({ i: -1, h: h.slice(), done: true, msg: `The club holds the top ${k}. The gatekeeper <b>${h[0]}</b> is the ${k}${['st', 'nd', 'rd'][k - 1] || 'th'} largest.` });
      return F;
    },
    render(f, { nums: a }) {
      const levels = [];
      for (let s = 0, w = 1; s < f.h.length; s += w, w *= 2) levels.push(f.h.slice(s, s + w).map((v, j) => [v, s + j]));
      return el('div', { class: 'vsplit' },
        el('div', null, row(a, { label: 'stream', cls: (k) => (k === f.i ? (f.rejected ? 'bad' : 'cur') : k < f.i || f.i === -1 ? 'seen' : '') }),
          f.kicked != null ? stats(['kicked out', f.kicked, 'bad']) : ''),
        el('div', { class: 'vheap' }, el('div', { class: 'vtable-h' }, '🏆 min-heap (top = gatekeeper)'),
          levels.map((lv) => el('div', { class: 'hrow' }, lv.map(([v, idx]) => el('div', { class: 'hnode' + (idx === 0 ? (f.done ? ' hit' : ' gate') : '') }, v))))));
    },
  };

  // ═════════ Graphs, tries & intervals ═════════
  const chipBox = (title, items) => el('div', { class: 'vtable' }, el('div', { class: 'vtable-h' }, title),
    el('div', { class: 'qchips' }, items.length ? items.map((x) => el('span', { class: 'chip' }, x)) : el('span', { class: 'vtable-empty' }, '(empty)')));

  // "1-2, 2>3:4" → [{u:'1', v:'2', w:null}, {u:'2', v:'3', w:4}]
  const parseEdges = (s) => {
    const out = [], re = /(\w+)\s*(->|>|-|–|—)\s*(\w+)(?:\s*[:=]\s*(-?\d+))?/g;
    let m;
    while ((m = re.exec(String(s)))) out.push({ u: m[1], v: m[3], w: m[4] != null ? +m[4] : null });
    return out;
  };
  const needInt = (x, lo, hi, what) => { if (!(Number.isInteger(x) && x >= lo && x <= hi)) throw new Error(`${what} must be a whole number from ${lo} to ${hi}.`); };

  // Nodes on a circle, edges as lines (arrows when directed), optional weights and badges.
  function graphSvg({ labels, edges, directed, nodeCls = () => '', nodeFill = () => null, edgeCls = () => '', badge = () => null, W = 520, H = 320 }) {
    const n = labels.length, cx = W / 2, cy = H / 2 + 10, R = Math.min(W, H) / 2 - 50;
    const P = labels.map((_, i) => (n === 1 ? [cx, cy] : [cx + R * Math.cos(-Math.PI / 2 + (2 * Math.PI * i) / n), cy + R * Math.sin(-Math.PI / 2 + (2 * Math.PI * i) / n)]));
    const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, class: 'vsvg gsvg' },
      svg('defs', null, svg('marker', { id: 'garr', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse' }, svg('path', { d: 'M0,0 L10,5 L0,10 z', fill: 'context-stroke' }))));
    edges.forEach((e, k) => {
      const [x1, y1] = P[e.ui], [x2, y2] = P[e.vi];
      const d = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / d, uy = (y2 - y1) / d, pad = directed ? 26 : 22;
      s.append(svg('line', { x1: x1 + ux * 22, y1: y1 + uy * 22, x2: x2 - ux * pad, y2: y2 - uy * pad, class: 'gedge ' + (edgeCls(e, k) || ''), 'marker-end': directed ? 'url(#garr)' : null }));
      // weight sits 35% along the edge (not the middle) so crossing diagonals don't stack labels
      if (e.w != null) s.append(svg('text', { x: x1 + (x2 - x1) * 0.35 - uy * 12, y: y1 + (y2 - y1) * 0.35 + ux * 12 + 4, class: 'gw' }, e.w));
    });
    labels.forEach((lab, i) => {
      const [x, y] = P[i], fill = nodeFill(i);
      const g = svg('g', { class: 'gnode ' + (nodeCls(i) || '') },
        svg('circle', { cx: x, cy: y, r: 20, style: fill ? `fill:${fill}` : null }),
        svg('text', { x, y: y + 5, class: 'glabel' }, lab));
      const b = badge(i);
      if (b != null && b !== '') g.append(svg('rect', { x: x - 24, y: y - 45, width: 48, height: 19, rx: 9.5, class: 'gbadge' }), svg('text', { x, y: y - 31.5, class: 'gbadge-t' }, b));
      s.append(g);
    });
    return s;
  }

  // ───────── Explorer + Radar: clone graph
  V.clone = {
    title: '🧭 Explorer + 📡 Radar — clone a graph',
    inputs: [['edges', 'undirected edges a-b', 'str'], ['start', 'start node', 'num']],
    frames(a) {
      const E = parseEdges(a.edges).map((e) => ({ u: +e.u, v: +e.v }));
      if (!E.length) throw new Error('Add at least one edge, like 1-2.');
      const n = Math.max(...E.flatMap((e) => [e.u, e.v]));
      if (n > 8 || E.some((e) => !(e.u >= 1 && e.v >= 1))) throw new Error('Use node labels 1..8.');
      needInt(a.start, 1, n, 'start');
      a._n = n; a._E = E.map((e) => ({ ui: e.u - 1, vi: e.v - 1 }));
      const nb = Array.from({ length: n + 1 }, () => []);
      E.forEach(({ u, v }) => { nb[u].push(v); nb[v].push(u); });
      nb.forEach((l) => l.sort((x, y) => x - y));
      const cloned = [], wired = new Set(), stack = [], F = [];
      const snap = (o) => F.push({ cloned: cloned.slice(), wired: [...wired], stack: stack.slice(), ...o });
      snap({ msg: `Start at node ${a.start}. The 📡 map (original → copy) starts empty.` });
      const clone = (x) => {
        if (cloned.includes(x)) { snap({ cur: x, reuse: true, msg: `${x} is already in the map → reuse <b>${x}'</b>. This check is what stops infinite loops around cycles.` }); return; }
        cloned.push(x); stack.push(x);
        snap({ cur: x, msg: `Create copy <b>${x}'</b> and record ${x} → ${x}' in the map <b>before</b> visiting neighbors (${nb[x].join(', ') || 'none'}).` });
        for (const y of nb[x]) {
          clone(y);
          wired.add(x + '>' + y);
          snap({ cur: x, msg: `Back in ${x}: wire ${x}' → ${y}'.` });
        }
        stack.pop();
        snap({ cur: stack[stack.length - 1], msg: `${x}' has all its neighbors wired → return it${stack.length ? ` to ${stack[stack.length - 1]}` : ''}.` });
      };
      clone(a.start);
      const missed = [...Array(n).keys()].map((i) => i + 1).filter((i) => !cloned.includes(i));
      snap({ done: true, msg: `Done: ${cloned.length} copies, every edge wired in both directions.${missed.length ? ` (Node ${missed.join(', ')} isn't connected to ${a.start}, so it was never reached.)` : ''} Each node and edge was handled once → O(V + E).` });
      return F;
    },
    render(f, a) {
      const labels = [...Array(a._n).keys()].map((i) => String(i + 1));
      const isWired = (e) => f.wired.includes(`${e.ui + 1}>${e.vi + 1}`) || f.wired.includes(`${e.vi + 1}>${e.ui + 1}`);
      const inStack = (i) => f.stack.includes(i + 1), isCloned = (i) => f.cloned.includes(i + 1);
      return el('div', null,
        el('div', { class: 'vpair' },
          el('div', null, el('div', { class: 'vtable-h' }, 'original'), graphSvg({ labels, edges: a._E, W: 300, H: 250,
            nodeCls: (i) => (i + 1 === f.cur ? 'cur' : inStack(i) ? 'queued' : isCloned(i) ? 'done' : ''),
            edgeCls: (e) => (isWired(e) ? 'on' : '') })),
          el('div', null, el('div', { class: 'vtable-h' }, 'copy'), graphSvg({ labels: labels.map((l) => l + "'"), edges: a._E.filter(isWired), W: 300, H: 250,
            nodeCls: (i) => (!isCloned(i) ? 'ghost' : i + 1 === f.cur ? 'cur' : 'done'), edgeCls: () => 'done' }))),
        el('div', { class: 'vsplit' }, table('📡 map: original → copy', f.cloned.map((x) => [x, x + "'"]), f.cur), chipBox('call stack (bottom → top)', f.stack.map(String))));
    },
  };

  // ───────── Ripple: rotting oranges (multi-source BFS)
  V.rot = {
    title: '🌊 Ripple — multi-source BFS (rotting oranges)',
    inputs: [['grid', 'grid rows of 0 / 1 / 2', 'grid']],
    frames({ grid: g }) {
      if (!g.length || g.length > 7 || g.some((r) => r.length > 9 || !/^[012]+$/.test(r))) throw new Error('Use up to 7 rows × 9 columns of 0 (empty), 1 (fresh) and 2 (rotten).');
      const st = g.map((r) => [...r].map(Number)), R = st.length;
      let fresh = 0, minutes = 0;
      const q = [];
      st.forEach((r, i) => r.forEach((v, j) => { if (v === 2) q.push([i, j]); if (v === 1) fresh++; }));
      const F = [], snap = (o) => F.push({ st: st.map((r) => r.slice()), minutes, fresh, ...o });
      snap({ newly: [], msg: `Minute 0: all <b>${q.length}</b> rotten orange(s) go into the queue at once (multi-source). Fresh oranges: ${fresh}.` });
      while (q.length && fresh) {
        minutes++;
        const layer = q.splice(0), newly = [];
        for (const [r, c] of layer) for (const [x, y] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]])
          if (x >= 0 && x < R && y >= 0 && y < st[x].length && st[x][y] === 1) { st[x][y] = 2; fresh--; q.push([x, y]); newly.push([x, y]); }
        snap({ newly, msg: `Minute ${minutes}: the ${layer.length} orange(s) from the last layer rot their fresh neighbors → <b>${newly.length}</b> newly rotten. Fresh left: ${fresh}.` });
      }
      snap({ newly: [], done: true, msg: fresh ? `Nothing left to spread, but <b>${fresh}</b> fresh orange(s) are cut off → answer <b>−1</b>.` : `No fresh oranges left after <b>${minutes}</b> minute(s). Each cell entered the queue at most once → O(rows × cols).` });
      return F;
    },
    render(f) {
      const C = Math.max(...f.st.map((r) => r.length));
      const box = el('div', { class: 'vgrid', style: { gridTemplateColumns: `repeat(${C}, 42px)` } });
      f.st.forEach((r, i) => r.forEach((v, j) => {
        const isNew = f.newly.some(([x, y]) => x === i && y === j);
        box.append(el('div', { class: 'gcell orange ' + (v === 0 ? 'empty' : v === 1 ? (f.done ? 'fresh bad' : 'fresh') : 'rotten') + (isNew ? ' cur' : '') }, v === 1 ? '🍊' : v === 2 ? '🤢' : ''));
      }));
      return el('div', { class: 'vsplit' }, box, stats(['minutes', f.minutes, 'warn'], ['fresh left', f.fresh, f.fresh ? '' : 'good']));
    },
  };

  // ───────── Quest Chain: topological sort
  V.topo = {
    title: '⛓️ Quest Chain — topological sort (Kahn\'s algorithm)',
    inputs: [['n', 'nodes n (0..n−1)', 'num'], ['edges', 'arrows before>after', 'str']],
    frames(a) {
      const n = a.n;
      needInt(n, 1, 8, 'n');
      const E = parseEdges(a.edges).map((e) => ({ ui: +e.u, vi: +e.v }));
      if (E.some((e) => !(e.ui >= 0 && e.ui < n && e.vi >= 0 && e.vi < n))) throw new Error(`Arrows must use nodes 0..${n - 1}, like 0>1.`);
      a._E = E;
      const out = Array.from({ length: n }, () => []), locks = Array(n).fill(0);
      E.forEach((e, k) => { out[e.ui].push(k); locks[e.vi]++; });
      const F = [], taken = [], q = [], used = [];
      const snap = (o) => F.push({ locks: locks.slice(), taken: taken.slice(), q: q.slice(), used: used.slice(), ...o });
      snap({ msg: 'Every arrow "before → after" puts a 🔒 on "after". The badges count each node\'s locks (its indegree).' });
      for (let i = 0; i < n; i++) if (!locks[i]) q.push(i);
      snap({ msg: q.length ? `Zero locks → ready right now: <b>${q.join(', ')}</b>. Into the queue.` : 'No node has zero locks, so we can\'t even start. There must be a cycle.' });
      while (q.length) {
        const u = q.shift();
        taken.push(u);
        snap({ cur: u, msg: `Take <b>${u}</b>. Order so far: ${taken.join(' → ')}.${out[u].length ? ' It removes a lock from every node it points to…' : ' It unlocks nothing.'}` });
        for (const k of out[u]) {
          const v = E[k].vi;
          locks[v]--; used.push(k);
          if (!locks[v]) q.push(v);
          snap({ cur: u, edge: k, msg: `${u} → ${v}: one lock off ${v} (🔒${locks[v]} left).${locks[v] ? '' : ` <b>${v} is free</b> → queue it.`}` });
        }
      }
      const stuck = [...Array(n).keys()].filter((i) => !taken.includes(i));
      snap({ done: true, stuck, msg: stuck.length ? `The queue is empty, but <b>${stuck.join(', ')}</b> still have locks. They wait on each other in a circle → <b>cycle: impossible</b>.` : `All ${n} done ✅ Valid order: <b>${taken.join(' → ')}</b>. Each node and arrow was handled once → O(V + E).` });
      return F;
    },
    render(f, a) {
      const taken = new Set(f.taken), stuck = new Set(f.stuck || []);
      return el('div', { class: 'vsplit' },
        graphSvg({ labels: [...Array(a.n).keys()].map(String), edges: a._E, directed: true,
          nodeCls: (i) => (i === f.cur ? 'cur' : stuck.has(i) ? 'bad' : taken.has(i) ? 'done' : f.q.includes(i) ? 'queued' : ''),
          edgeCls: (e, k) => (k === f.edge ? 'cur' : f.used.includes(k) ? 'done' : stuck.has(e.ui) && stuck.has(e.vi) ? 'bad' : ''),
          badge: (i) => (taken.has(i) ? '#' + (f.taken.indexOf(i) + 1) : '🔒' + f.locks[i]) }),
        el('div', null, chipBox('queue (zero locks)', f.q.map(String)), chipBox('order', f.taken.map(String))));
    },
  };

  // ───────── Alliance: union-find
  V.unionfind = {
    title: '🤝 Alliance — Union-Find',
    inputs: [['edges', 'edges a-b (nodes 1..n)', 'str']],
    frames(a) {
      const E = parseEdges(a.edges).map((e) => ({ u: +e.u, v: +e.v }));
      if (!E.length) throw new Error('Add at least one edge, like 1-2.');
      const n = Math.max(...E.flatMap((e) => [e.u, e.v]));
      if (n > 9 || E.some((e) => !(e.u >= 1 && e.v >= 1))) throw new Error('Use node labels 1..9.');
      a._n = n; a._E = E.map((e) => ({ ui: e.u - 1, vi: e.v - 1 }));
      const parent = [...Array(n + 1).keys()], F = [];
      const snap = (o) => F.push({ parent: parent.slice(), ...o });
      const find = (x) => { const path = [x]; while (parent[x] !== x) { x = parent[x]; path.push(x); } path.forEach((p) => (parent[p] = x)); return [x, path]; };
      snap({ k: -1, msg: 'Everyone starts as their own clan leader 👑 (parent[i] = i). Colors show clans.' });
      for (let k = 0; k < E.length; k++) {
        const { u, v } = E[k];
        const [ru, pu] = find(u), [rv, pv] = find(v);
        const squashed = pu.length > 2 || pv.length > 2;
        snap({ k, msg: `Road ${u}–${v}. Leader of ${u}: ${pu.join(' → ')} = <b>👑${ru}</b>. Leader of ${v}: ${pv.join(' → ')} = <b>👑${rv}</b>.${squashed ? ' Path compression: everyone on those paths now points straight at their leader.' : ''}` });
        if (ru === rv) {
          snap({ k, bad: true, done: true, msg: `Same leader 👑${ru}, so ${u} and ${v} were <b>already allies</b>. This road closes a loop → redundant: <b>[${u}, ${v}]</b>.` });
          return F;
        }
        parent[ru] = rv;
        snap({ k, msg: `Different clans → merge: 👑${ru} now follows 👑${rv}. One parent change, no searching.` });
      }
      for (let i = 1; i <= n; i++) find(i);
      const groups = new Set(parent.slice(1)).size;
      snap({ k: E.length, done: true, msg: `No redundant road. Clans left: <b>${groups}</b>. Every find was nearly O(1).` });
      return F;
    },
    render(f, a) {
      const root = (x) => { while (f.parent[x] !== x) x = f.parent[x]; return x; };
      const ids = [...Array(a._n).keys()].map((i) => i + 1), curE = a._E[f.k];
      return el('div', null,
        graphSvg({ labels: ids.map(String), edges: a._E,
          nodeFill: (i) => clanFill(root(i + 1), 35),
          nodeCls: (i) => (curE && (curE.ui === i || curE.vi === i) ? (f.bad ? 'bad' : 'cur') : ''),
          edgeCls: (e, k) => (k === f.k ? (f.bad ? 'bad' : 'cur') : k < f.k ? 'on' : 'pending'),
          badge: (i) => (f.parent[i + 1] === i + 1 ? '👑' : null) }),
        row(ids, { idx: false, label: 'node' }),
        row(ids.map((i) => f.parent[i]), { idx: false, label: 'parent', cls: (i) => (f.parent[i + 1] === i + 1 ? 'src' : '') }));
    },
  };

  // ───────── GPS: Dijkstra
  V.dijkstra = {
    title: '🛰️ GPS — Dijkstra with a min-heap',
    inputs: [['n', 'nodes n (1..n)', 'num'], ['edges', 'directed edges u>v:w', 'str'], ['src', 'start', 'num']],
    frames(a) {
      const n = a.n;
      needInt(n, 1, 8, 'n'); needInt(a.src, 1, n, 'start');
      const E = parseEdges(a.edges).map((e) => ({ ui: +e.u - 1, vi: +e.v - 1, w: e.w ?? 1 }));
      if (E.some((e) => !(e.ui >= 0 && e.ui < n && e.vi >= 0 && e.vi < n))) throw new Error(`Edges must use nodes 1..${n}, like 1>2:4.`);
      if (E.some((e) => e.w < 0)) throw new Error('Dijkstra needs weights ≥ 0.');
      a._E = E;
      const adj = Array.from({ length: n }, () => []);
      E.forEach((e, k) => adj[e.ui].push(k));
      const dist = Array(n).fill(null), best = Array(n).fill(Infinity), heap = [[0, a.src - 1]], F = [];
      best[a.src - 1] = 0;
      const snap = (o) => F.push({ dist: dist.slice(), best: best.slice(), heap: heap.slice().sort((x, y) => x[0] - y[0] || x[1] - y[1]), ...o });
      snap({ msg: `Push (0, ${a.src}) onto the min-heap: we're at node ${a.src} at time 0.` });
      while (heap.length) {
        heap.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
        const [d, u] = heap.shift();
        if (dist[u] != null) { snap({ cur: u, msg: `Pop (${d}, ${u + 1}), but ${u + 1} was already settled at ${dist[u]}. Stale entry → skip.` }); continue; }
        dist[u] = d;
        snap({ cur: u, msg: `Pop the cheapest: (${d}, ${u + 1}). <b>Settle ${u + 1} at time ${d}</b>. Nothing cheaper can exist, because every other route already costs ≥ ${d}.` });
        for (const k of adj[u]) {
          const { vi: v, w } = E[k];
          if (dist[v] != null) continue;
          const nd = d + w, better = nd < best[v];
          if (better) best[v] = nd;
          heap.push([nd, v]);
          snap({ cur: u, edge: k, msg: `${u + 1} → ${v + 1} costs ${w}: reach ${v + 1} at ${d} + ${w} = <b>${nd}</b>${better ? ' (best so far)' : ` (we already know ${best[v]})`}. Push (${nd}, ${v + 1}).` });
        }
      }
      const missing = dist.map((d, i) => (d == null ? i + 1 : null)).filter((x) => x != null);
      snap({ done: true, msg: missing.length ? `The heap is empty but node ${missing.join(', ')} was never reached → answer <b>−1</b>.` : `Everything is settled. The slowest arrival is max(${dist.join(', ')}) = <b>${Math.max(...dist)}</b>.` });
      return F;
    },
    render(f, a) {
      return el('div', { class: 'vsplit' },
        graphSvg({ labels: [...Array(a.n).keys()].map((i) => String(i + 1)), edges: a._E, directed: true,
          nodeCls: (i) => (i === f.cur ? 'cur' : f.dist[i] != null ? 'done' : f.best[i] < Infinity ? 'queued' : ''),
          edgeCls: (e, k) => (k === f.edge ? 'cur' : f.dist[e.ui] != null && f.dist[e.vi] != null && f.dist[e.vi] === f.dist[e.ui] + e.w ? 'done' : ''),
          badge: (i) => (f.dist[i] != null ? '✓ ' + f.dist[i] : f.best[i] < Infinity ? '≤ ' + f.best[i] : '∞') }),
        chipBox('🏆 min-heap (time, node)', f.heap.map(([d, v]) => `(${d}, ${v + 1})`)));
    },
  };

  // ───────── Word Tree: trie insert + search (with "." jokers)
  V.trie = {
    title: '🌳 Word Tree — trie insert & search',
    inputs: [['words', 'words', 'str'], ['query', 'search ( . = any letter)', 'str']],
    frames(a) {
      const words = String(a.words).toLowerCase().split(/[\s,]+/).filter(Boolean);
      if (!words.length || words.length > 8 || words.some((w) => !/^[a-z]{1,7}$/.test(w))) throw new Error('Use 1–8 lowercase words of up to 7 letters.');
      const q = String(a.query).trim().toLowerCase();
      if (!/^[a-z.]{1,7}$/.test(q)) throw new Error('Search for 1–7 lowercase letters or dots.');
      const N = [{ ch: '', kids: {}, depth: 0, parent: -1 }], ends = new Set(), F = [];
      a._N = N;
      const word = (i) => { let s = ''; while (i > 0) { s = N[i].ch + s; i = N[i].parent; } return s; };
      const snap = (o) => F.push({ upto: N.length, ends: [...ends], path: [], seen: [], ...o });
      snap({ msg: 'An empty root. Every word will become a path of letters going down from here.' });
      for (const w of words) {
        let cur = 0, created = 0;
        const path = [0];
        for (const ch of w) {
          if (N[cur].kids[ch] == null) { N.push({ ch, kids: {}, depth: N[cur].depth + 1, parent: cur }); N[cur].kids[ch] = N.length - 1; created++; }
          cur = N[cur].kids[ch];
          path.push(cur);
        }
        ends.add(cur);
        const shared = w.length - created;
        snap({ path, cur, msg: `insert("<b>${w}</b>"): ${!created ? 'every letter already existed' : shared ? `shared the first ${shared} letter(s) "${w.slice(0, shared)}", created ${created} new node(s)` : `${created} new node(s)`} → mark ★ on the last node.` });
      }
      const seen = new Set();
      snap({ phase: true, msg: `Now <b>search("${q}")</b>${q.includes('.') ? '. Each "." means: try every child.' : '. One step down per letter.'}` });
      const dfs = (node, i, path) => {
        seen.add(node);
        if (i === q.length) {
          const ok = ends.has(node);
          snap({ path, cur: node, seen: [...seen], hit: ok, miss: !ok, msg: ok ? `All letters used and this node has a ★ → <b>match "${word(node)}"</b>.` : `All letters used, but there's no ★ here: "${word(node)}" is only a prefix, not a stored word.` });
          return ok;
        }
        const ch = q[i];
        const kids = Object.keys(N[node].kids).sort();
        const options = ch === '.' ? kids : N[node].kids[ch] != null ? [ch] : [];
        if (!options.length) { snap({ path, cur: node, seen: [...seen], miss: true, msg: `No child "${ch}" below "${word(node) || 'root'}" → dead end.` }); return false; }
        snap({ path, cur: node, seen: [...seen], msg: ch === '.' ? `At "${word(node) || 'root'}", "." (position ${i}) → try every child: ${options.join(', ')}.` : `At "${word(node) || 'root'}": next letter "${ch}" exists → step down to "${word(N[node].kids[ch])}".` });
        for (const c of options) { const child = N[node].kids[c]; if (dfs(child, i + 1, path.concat(child))) return true; }
        return false;
      };
      const found = dfs(0, 0, [0]);
      let tail = `search("${q}") → <b>${found}</b>.`;
      if (!q.includes('.')) {
        let node = 0;
        for (const ch of q) { node = node == null ? null : N[node].kids[ch] ?? null; }
        tail += ` startsWith("${q}") → <b>${node != null}</b>. Each one costs one step per letter, no matter how many words are stored.`;
      } else tail += ' Every "." multiplies the branches to try, which is why the real problem limits the number of dots.';
      snap({ seen: [...seen], done: true, hit: found, msg: tail });
      return F;
    },
    render(f, a) {
      const N = a._N, pos = [];
      let slot = 0, maxD = 0;
      const lay = (i) => { maxD = Math.max(maxD, N[i].depth); const kids = Object.keys(N[i].kids).sort().map((c) => N[i].kids[c]); if (!kids.length) pos[i] = slot++; else { kids.forEach(lay); pos[i] = (pos[kids[0]] + pos[kids[kids.length - 1]]) / 2; } };
      lay(0);
      const W = Math.max(380, slot * 46 + 40), H = maxD * 56 + 60, X = (i) => 20 + 23 + pos[i] * 46, Y = (i) => 28 + N[i].depth * 56;
      const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, class: 'vsvg tsvg-trie', style: `min-width:${Math.min(W, 640)}px; max-width:${Math.round(W * 1.15)}px; margin: 0 auto` });
      const onPath = new Set(f.path), seen = new Set(f.seen), ends = new Set(f.ends);
      for (let i = 1; i < f.upto; i++) s.append(svg('line', { x1: X(N[i].parent), y1: Y(N[i].parent) + 16, x2: X(i), y2: Y(i) - 16, class: 'gedge ' + (onPath.has(i) ? 'cur' : seen.has(i) ? 'on' : '') }));
      for (let i = 0; i < f.upto; i++) {
        const cls = i === f.cur ? (f.hit ? 'done' : f.miss ? 'bad' : 'cur') : onPath.has(i) ? 'queued' : seen.has(i) ? 'seen' : '';
        const g = svg('g', { class: 'gnode ' + cls }, svg('circle', { cx: X(i), cy: Y(i), r: 16 }), svg('text', { x: X(i), y: Y(i) + 5, class: 'glabel' }, i ? N[i].ch : '•'));
        if (ends.has(i)) g.append(svg('text', { x: X(i) + 15, y: Y(i) - 10, class: 'gstar' }, '★'));
        s.append(g);
      }
      return el('div', { class: 'vscroll' }, s);
    },
  };

  // ───────── Timeline helpers
  const parsePairs = (s) => {
    const v = (String(s).match(/\d+/g) || []).map(Number);
    if (v.length % 2) throw new Error('Each interval needs a start and an end, like 1-3.');
    const out = [];
    for (let i = 0; i < v.length; i += 2) {
      if (v[i] > v[i + 1]) throw new Error(`[${v[i]}, ${v[i + 1]}] has its start after its end.`);
      out.push([v[i], v[i + 1]]);
    }
    return out;
  };
  const spanOf = (a, list) => { a._lo = Math.min(...list.map((x) => x[0])); a._hi = Math.max(...list.map((x) => x[1])); };
  function timeline({ rows, result = null, lo, hi, line = null, resultLabel = 'result' }) {
    const W = 600, L = 76, Rm = 18, lane = 30, top = 22;
    const H = top + rows.length * lane + (result ? lane + 16 : 0) + 22;
    const X = (v) => L + ((v - lo) / Math.max(1, hi - lo)) * (W - L - Rm);
    const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, class: 'vsvg tsvg' });
    const step = Math.max(1, Math.ceil((hi - lo) / 12));
    for (let t = lo; t <= hi; t += step) s.append(svg('line', { x1: X(t), x2: X(t), y1: top - 8, y2: H - 18, class: 'tgrid' }), svg('text', { x: X(t), y: H - 4, class: 'ttick' }, t));
    const bar = (r, y, extra) => svg('rect', { x: X(r.s), y: y + 3, width: Math.max(5, X(r.e) - X(r.s)), height: lane - 10, rx: 6, class: 'tbar ' + extra + ' ' + (r.cls || '') });
    rows.forEach((r, i) => { const y = top + i * lane; s.append(svg('text', { x: L - 8, y: y + 17, class: 'tlab' }, r.label ?? `[${r.s},${r.e}]`), bar(r, y, '')); });
    if (result) {
      const y = top + rows.length * lane + 12;
      s.append(svg('line', { x1: 8, x2: W - 8, y1: y - 4, y2: y - 4, class: 'tsep' }), svg('text', { x: L - 8, y: y + 17, class: 'tlab res' }, resultLabel));
      result.forEach((r) => s.append(bar(r, y, 'res')));
    }
    if (line != null && Number.isFinite(line)) s.append(svg('line', { x1: X(line), x2: X(line), y1: top - 12, y2: H - 18, class: 'tline' }));
    return el('div', { class: 'vscroll' }, s);
  }
  const fmt = (list) => list.map(([s, e]) => `[${s},${e}]`).join(' ');

  // ───────── Timeline: merge intervals
  V.merge = {
    title: '📅 Timeline — merge intervals',
    inputs: [['intervals', 'intervals (start-end, …)', 'str']],
    frames(a) {
      const iv = parsePairs(a.intervals);
      if (!iv.length) throw new Error('Add some intervals, like 1-3, 2-6.');
      cap(iv, 9, 'intervals'); spanOf(a, iv);
      const F = [], sorted = iv.slice().sort((x, y) => x[0] - y[0] || x[1] - y[1]), out = [];
      F.push({ rows: iv.map(([s, e]) => ({ s, e })), out: [], msg: 'A messy pile. Comparing every pair with every other pair would be O(n²)…' });
      F.push({ rows: sorted.map(([s, e]) => ({ s, e })), out: [], msg: '<b>Sort by start.</b> Now an interval can only overlap the block we are building right now.' });
      sorted.forEach(([s, e], i) => {
        let msg;
        const last = out[out.length - 1];
        if (last && s <= last[1]) {
          const old = last[1];
          last[1] = Math.max(old, e);
          msg = `[${s},${e}] starts at ${s} ≤ ${old} (the current block's end) → overlap. ${e <= old ? `It sits completely inside, so the block stays [${last[0]},${last[1]}] (that's why we take the max end!).` : `Extend the block to <b>[${last[0]},${last[1]}]</b>.`}`;
        } else {
          msg = last ? `[${s},${e}] starts at ${s} > ${last[1]} → no overlap. <b>Start a new block.</b>` : `First interval [${s},${e}] starts the first block.`;
          out.push([s, e]);
        }
        F.push({ rows: sorted.map(([x, y], j) => ({ s: x, e: y, cls: j === i ? 'cur' : j < i ? 'dim' : '' })), out: out.map(([x, y], j) => ({ s: x, e: y, cls: j === out.length - 1 ? 'cur' : '' })), msg });
      });
      F.push({ rows: sorted.map(([s, e]) => ({ s, e, cls: 'dim' })), out: out.map(([s, e]) => ({ s, e })), msg: `Done: <b>${fmt(out)}</b>. One sort + one sweep → O(n log n).` });
      return F;
    },
    render(f, a) { return timeline({ rows: f.rows, result: f.out, lo: a._lo, hi: a._hi }); },
  };

  // ───────── Timeline: insert interval
  V.insert = {
    title: '📅 Timeline — insert an interval',
    inputs: [['intervals', 'sorted intervals', 'str'], ['new', 'new interval', 'str']],
    frames(a) {
      const iv = parsePairs(a.intervals), nw = parsePairs(a.new);
      if (nw.length !== 1) throw new Error('Give exactly one new interval, like 4-8.');
      cap(iv, 8, 'intervals');
      for (let i = 1; i < iv.length; i++) if (iv[i][0] <= iv[i - 1][1]) throw new Error('The existing intervals must be sorted and must not overlap.');
      spanOf(a, iv.concat(nw));
      let [s, e] = nw[0], i = 0;
      const F = [], out = [], tag = Array(iv.length).fill('');
      const snap = (curI, msg, curOut = -1) => F.push({ rows: iv.map(([x, y], j) => ({ s: x, e: y, cls: j === curI ? 'cur' : tag[j] })).concat([{ s, e, cls: 'new', label: 'new' }]), out: out.map(([x, y], j) => ({ s: x, e: y, cls: j === curOut ? 'cur' : '' })), msg });
      snap(-1, `The calendar is already sorted. New interval <b>[${s},${e}]</b> (gold). Three phases: left, overlap, right.`);
      while (i < iv.length && iv[i][1] < s) { out.push(iv[i]); tag[i] = 'dim'; snap(i, `<b>Left:</b> [${iv[i]}] ends at ${iv[i][1]} < ${s}, entirely before the new one. Copy it.`, out.length - 1); i++; }
      while (i < iv.length && iv[i][0] <= e) {
        const [x, y] = iv[i], [ps, pe] = [s, e];
        s = Math.min(s, x); e = Math.max(e, y); tag[i] = 'gone';
        snap(i, `<b>Overlap:</b> [${x},${y}] starts at ${x} ≤ ${pe} (the new interval's end) → swallow it. New grows from [${ps},${pe}] to <b>[${s},${e}]</b>.`);
        i++;
      }
      out.push([s, e]);
      snap(-1, `Place the merged new interval <b>[${s},${e}]</b>.`, out.length - 1);
      while (i < iv.length) { out.push(iv[i]); tag[i] = 'dim'; snap(i, `<b>Right:</b> [${iv[i]}] starts after ${e}. Copy it.`, out.length - 1); i++; }
      snap(-1, `Result: <b>${fmt(out)}</b> in one O(n) sweep, with no sorting needed.`);
      return F;
    },
    render(f, a) { return timeline({ rows: f.rows, result: f.out, lo: a._lo, hi: a._hi }); },
  };

  // ───────── Timeline: non-overlapping intervals (keep the most)
  V.erase = {
    title: '📅 Timeline — keep the most, remove the fewest',
    inputs: [['intervals', 'intervals (start-end, …)', 'str']],
    frames(a) {
      const iv = parsePairs(a.intervals);
      if (!iv.length) throw new Error('Add some intervals, like 1-3, 2-4.');
      cap(iv, 9, 'intervals'); spanOf(a, iv);
      const F = [], sorted = iv.slice().sort((x, y) => x[1] - y[1] || x[0] - y[0]), keep = [], status = [];
      F.push({ rows: iv.map(([s, e]) => ({ s, e })), out: [], msg: 'Goal: keep as many non-clashing intervals as possible. (Touching is allowed.)' });
      F.push({ rows: sorted.map(([s, e]) => ({ s, e })), out: [], msg: '<b>Sort by END time.</b> The meeting that ends first leaves the most room for everything after it.' });
      let last = -Infinity;
      sorted.forEach(([s, e], i) => {
        let msg;
        if (s >= last) { status[i] = 'done'; keep.push([s, e]); msg = `[${s},${e}] starts at ${s} ≥ ${Number.isFinite(last) ? last : '−∞'} → it fits. <b>Keep it</b>; the last end is now ${e}.`; last = e; }
        else { status[i] = 'bad'; msg = `[${s},${e}] starts at ${s} < ${last} → it clashes with a meeting we kept. <b>Remove it</b>.`; }
        F.push({ rows: sorted.map(([x, y], j) => ({ s: x, e: y, cls: j === i ? (status[i] === 'done' ? 'cur' : 'bad') : status[j] || '' })), out: keep.map(([x, y]) => ({ s: x, e: y })), line: last, msg });
      });
      F.push({ rows: sorted.map(([s, e], j) => ({ s, e, cls: status[j] })), out: keep.map(([x, y]) => ({ s: x, e: y })), line: last, msg: `Kept ${keep.length}, so remove <b>${iv.length - keep.length}</b>. One sort + one sweep → O(n log n).` });
      return F;
    },
    render(f, a) { return timeline({ rows: f.rows, result: f.out, lo: a._lo, hi: a._hi, line: f.line, resultLabel: 'kept' }); },
  };

  // ═════════ Trees & heaps ═════════
  // "3,9,20,null,null,15,7" (LeetCode level order) → { val, L, R, root } with -1 for "no child".
  const parseTree = (s) => {
    const isNull = (t) => /^(null|none|#|x|-)$/i.test(t);
    const toks = String(s).split(/[\s,]+/).filter(Boolean);
    if (!toks.length || isNull(toks[0])) throw new Error('Start with a root value, e.g. 3,9,20,null,null,15,7');
    if (toks.some((t) => !isNull(t) && Number.isNaN(+t))) throw new Error('Use numbers and "null" only (LeetCode level order).');
    const val = [], L = [], R = [], q = [];
    const mk = (t) => { val.push(+t); L.push(-1); R.push(-1); return val.length - 1; };
    const root = mk(toks[0]);
    q.push(root);
    let i = 1;
    while (q.length && i < toks.length) {
      const p = q.shift();
      for (const side of [L, R]) {
        if (i >= toks.length) break;
        const t = toks[i++];
        if (!isNull(t)) { const c = mk(t); side[p] = c; q.push(c); }
      }
    }
    if (val.length > 15) throw new Error('Keep the tree to 15 nodes or fewer so it fits.');
    return { val, L, R, root };
  };

  // Binary tree drawn with in-order x positions; reuses the graph node/edge styles.
  function treeSvg(T, { nodeCls = () => '', badge = () => null, edgeCls = () => '' } = {}) {
    const pos = [], dep = [], order = [];
    let k = 0, maxD = 0;
    const walk = (u, d) => { if (u < 0) return; dep[u] = d; maxD = Math.max(maxD, d); order.push(u); walk(T.L[u], d + 1); pos[u] = k++; walk(T.R[u], d + 1); };
    walk(T.root, 0);
    const W = Math.max(360, k * 52 + 40), H = (maxD + 1) * 72 + 40, X = (u) => 46 + pos[u] * 52, Y = (u) => 52 + dep[u] * 72;
    const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, class: 'vsvg', style: `min-width:${Math.min(W, 560)}px; max-width:${Math.round(W * 1.25)}px; margin: 0 auto` });
    order.forEach((u) => [T.L[u], T.R[u]].forEach((c) => { if (c >= 0) s.append(svg('line', { x1: X(u), y1: Y(u) + 20, x2: X(c), y2: Y(c) - 20, class: 'gedge ' + (edgeCls(u, c) || '') })); }));
    order.forEach((u) => {
      const g = svg('g', { class: 'gnode ' + (nodeCls(u) || '') }, svg('circle', { cx: X(u), cy: Y(u), r: 20 }), svg('text', { x: X(u), y: Y(u) + 5, class: 'glabel' }, T.val[u]));
      const b = badge(u);
      if (b != null && b !== '') { const w = Math.max(40, String(b).length * 7.2 + 12); g.append(svg('rect', { x: X(u) - w / 2, y: Y(u) - 46, width: w, height: 19, rx: 9.5, class: 'gbadge' }), svg('text', { x: X(u), y: Y(u) - 32.5, class: 'gbadge-t' }, b)); }
      s.append(g);
    });
    return el('div', { class: 'vscroll' }, s);
  }
  const treeInput = [['tree', 'tree (level order, null = empty)', 'str']];

  // ───────── Chain of Command: maximum depth
  V.treedepth = {
    title: '🎖️ Chain of Command — maximum depth',
    inputs: treeInput,
    frames(a) {
      const T = (a._T = parseTree(a.tree)), res = {}, stack = [], F = [];
      const snap = (o) => F.push({ res: { ...res }, stack: stack.slice(), ...o });
      snap({ msg: 'Nobody counts the whole army. Each node asks its two children "how deep are you?" and adds 1. An empty spot answers <b>0</b>.' });
      const go = (u) => {
        if (u < 0) return 0;
        stack.push(u);
        const leaf = T.L[u] < 0 && T.R[u] < 0;
        if (!leaf) snap({ cur: u, msg: `Node ${T.val[u]}: "Children, report your depths!"` });
        const l = go(T.L[u]), r = go(T.R[u]);
        res[u] = 1 + Math.max(l, r);
        snap({ cur: u, msg: leaf ? `Leaf ${T.val[u]}: both children are empty (0, 0) → reports <b>1</b>.` : `Node ${T.val[u]}: left says ${l}, right says ${r} → reports 1 + max(${l}, ${r}) = <b>${res[u]}</b> to its parent.` });
        stack.pop();
        return res[u];
      };
      const d = go(T.root);
      snap({ done: true, msg: `The root reports <b>${d}</b>. Every node was asked exactly once → O(n).` });
      return F;
    },
    render(f, a) {
      return treeSvg(a._T, { nodeCls: (u) => (u === f.cur ? (f.done ? 'done' : 'cur') : f.res[u] != null ? 'done' : f.stack.includes(u) ? 'queued' : ''), badge: (u) => (f.res[u] != null ? 'd=' + f.res[u] : null) });
    },
  };

  // ───────── Chain of Command: invert
  V.treeinvert = {
    title: '🎖️ Chain of Command — invert (mirror) a tree',
    inputs: treeInput,
    frames(a) {
      const T = parseTree(a.tree), L = T.L.slice(), R = T.R.slice(), done = new Set(), F = [];
      a._T = T;
      const name = (c) => (c < 0 ? '∅' : T.val[c]);
      const snap = (o) => F.push({ L: L.slice(), R: R.slice(), done: [...done], ...o });
      snap({ msg: 'Every node does the same tiny job: swap its two children. Then each child does the same.' });
      const go = (u) => {
        if (u < 0) return;
        if (L[u] < 0 && R[u] < 0) { done.add(u); snap({ cur: u, msg: `Leaf ${T.val[u]}: nothing to swap.` }); return; }
        const was = `${name(L[u])} | ${name(R[u])}`;
        [L[u], R[u]] = [R[u], L[u]];
        snap({ cur: u, msg: `Node ${T.val[u]}: swap children (${was}) → (<b>${name(L[u])} | ${name(R[u])}</b>). Now mirror each child's subtree.` });
        go(L[u]); go(R[u]);
        done.add(u);
      };
      go(T.root);
      snap({ end: true, msg: 'Every node swapped once → the whole tree is mirrored. O(n) time, O(height) stack.' });
      return F;
    },
    render(f, a) {
      return treeSvg({ ...a._T, L: f.L, R: f.R }, { nodeCls: (u) => (u === f.cur ? 'cur' : f.end || f.done.includes(u) ? 'done' : '') });
    },
  };

  // ───────── Ripple: level order
  V.treelevels = {
    title: '🌊 Ripple — level order (BFS)',
    inputs: treeInput,
    frames(a) {
      const T = (a._T = parseTree(a.tree)), lvl = {}, F = [], out = [];
      let q = [T.root], level = 0;
      F.push({ q: q.slice(), lvl: {}, out: [], msg: 'The queue starts with just the root: that IS level 0.' });
      while (q.length) {
        const size = q.length, vals = q.map((u) => T.val[u]), next = [];
        q.forEach((u) => { lvl[u] = level; if (T.L[u] >= 0) next.push(T.L[u]); if (T.R[u] >= 0) next.push(T.R[u]); });
        out.push(vals);
        F.push({ q: q.slice(), cur: q.slice(), lvl: { ...lvl }, out: out.map((x) => x.slice()), msg: `Snapshot the queue size: <b>${size}</b>. Pop exactly those ${size} → level ${level} = [${vals.join(', ')}]. Their children join the queue${next.length ? `: ${next.map((u) => T.val[u]).join(', ')}` : ' (none)'}.` });
        q = next; level++;
      }
      F.push({ q: [], lvl: { ...lvl }, out, done: true, msg: `Queue empty. Result: <b>[${out.map((r) => '[' + r.join(',') + ']').join(', ')}]</b>. Each node entered the queue once → O(n).` });
      return F;
    },
    render(f, a) {
      return el('div', null,
        treeSvg(a._T, { nodeCls: (u) => (f.cur && f.cur.includes(u) ? 'cur' : f.lvl[u] != null ? 'done' : f.q.includes(u) ? 'queued' : ''), badge: (u) => (f.lvl[u] != null ? 'L' + f.lvl[u] : null) }),
        el('div', { class: 'vsplit' }, chipBox('queue (front →)', f.q.map((u) => String(a._T.val[u]))), chipBox('levels so far', f.out.map((r) => '[' + r.join(', ') + ']'))));
    },
  };

  // ───────── Chain of Command: validate BST (ranges flow down)
  V.treebst = {
    title: '🎖️ Chain of Command — validate a BST with ranges',
    inputs: treeInput,
    frames(a) {
      const T = (a._T = parseTree(a.tree)), range = {}, ok = {}, F = [];
      const fmt = (x) => (x === -Infinity ? '−∞' : x === Infinity ? '+∞' : x);
      const snap = (o) => F.push({ range: { ...range }, ok: { ...ok }, ...o });
      snap({ msg: 'The root may be anything: range (−∞, +∞). Going LEFT tightens the upper bound; going RIGHT tightens the lower bound.' });
      let bad = null;
      const go = (u, lo, hi) => {
        if (u < 0 || bad != null) return;
        range[u] = `(${fmt(lo)},${fmt(hi)})`;
        const v = T.val[u];
        ok[u] = lo < v && v < hi;
        if (!ok[u]) { bad = u; snap({ cur: u, msg: `Node ${v} must be in ${range[u]}, but it isn't. ❌ <b>Not a valid BST</b>. (Its parent alone looks fine; an ancestor's rule is what breaks.)` }); return; }
        snap({ cur: u, msg: `Node ${v} must be in ${range[u]} ✓. Left child gets (${fmt(lo)}, ${v}); right child gets (${v}, ${fmt(hi)}).` });
        go(T.L[u], lo, v); go(T.R[u], v, hi);
      };
      go(T.root, -Infinity, Infinity);
      if (bad == null) snap({ done: true, msg: 'Every node fit inside the range handed down by its ancestors → ✅ <b>valid BST</b>. O(n).' });
      return F;
    },
    render(f, a) {
      return treeSvg(a._T, { nodeCls: (u) => (f.ok[u] === false ? 'bad' : u === f.cur ? 'cur' : f.ok[u] ? 'done' : ''), badge: (u) => f.range[u] });
    },
  };

  // ───────── Chain of Command: diameter (return height, track best)
  V.treediam = {
    title: '🎖️ Chain of Command — diameter (return one thing, track another)',
    inputs: treeInput,
    frames(a) {
      const T = (a._T = parseTree(a.tree)), h = {}, F = [];
      let best = 0, bestNode = T.root;
      const snap = (o) => F.push({ h: { ...h }, best, ...o });
      snap({ msg: 'Each node reports its HEIGHT upward. On the way, it checks the longest path that BENDS at it: left height + right height.' });
      const go = (u) => {
        if (u < 0) return 0;
        const l = go(T.L[u]), r = go(T.R[u]);
        h[u] = 1 + Math.max(l, r);
        const better = l + r > best;
        if (better) { best = l + r; bestNode = u; }
        snap({ cur: u, msg: `Node ${T.val[u]}: left height ${l}, right height ${r}. Path bending here = ${l} + ${r} = <b>${l + r}</b> edges${better ? ' → new best!' : ` (best stays ${best})`}. Report height ${h[u]} up.` });
        return h[u];
      };
      go(T.root);
      // highlight the winning path: deepest chain down each side of bestNode
      const path = new Set([bestNode]);
      const down = (u) => { while (u >= 0) { path.add(u); const l = T.L[u], r = T.R[u]; u = (h[l] || 0) >= (h[r] || 0) ? l : r; } };
      down(T.L[bestNode]); down(T.R[bestNode]);
      snap({ done: true, path: [...path], msg: `Diameter = <b>${best}</b> edges, bending at node ${T.val[bestNode]}${bestNode === T.root ? '' : ' (not the root!)'}. One post-order pass → O(n).` });
      return F;
    },
    render(f, a) {
      const on = new Set(f.path || []);
      return el('div', null, treeSvg(a._T, {
        nodeCls: (u) => (f.done ? (on.has(u) ? 'done' : '') : u === f.cur ? 'cur' : f.h[u] != null ? 'seen' : ''),
        edgeCls: (u, c) => (f.done && on.has(u) && on.has(c) ? 'done' : ''),
        badge: (u) => (f.h[u] != null ? 'h=' + f.h[u] : null) }),
        stats(['best so far', f.best + ' edges', 'good']));
    },
  };

  // ───────── heap helpers
  const mkHeap = (before) => {
    const h = [];
    const up = (i) => { while (i > 0) { const p = (i - 1) >> 1; if (!before(h[i], h[p])) break; [h[i], h[p]] = [h[p], h[i]]; i = p; } };
    const down = (i) => { for (;;) { let m = i; const l = 2 * i + 1, r = l + 1; if (l < h.length && before(h[l], h[m])) m = l; if (r < h.length && before(h[r], h[m])) m = r; if (m === i) return; [h[i], h[m]] = [h[m], h[i]]; i = m; } };
    return { h, size: () => h.length, top: () => h[0], push(x) { h.push(x); up(h.length - 1); }, pop() { const t = h[0], last = h.pop(); if (h.length) { h[0] = last; down(0); } return t; } };
  };
  const heapBox = (title, arr, show = (x) => x, topCls = 'gate') => {
    const levels = [];
    for (let s = 0, w = 1; s < arr.length; s += w, w *= 2) levels.push(arr.slice(s, s + w).map((v, j) => [v, s + j]));
    return el('div', { class: 'vheap' }, el('div', { class: 'vtable-h' }, title),
      arr.length ? levels.map((lv) => el('div', { class: 'hrow' }, lv.map(([v, idx]) => el('div', { class: 'hnode' + (idx === 0 ? ' ' + topCls : '') }, show(v))))) : el('div', { class: 'vtable-empty' }, '(empty)'));
  };

  // ───────── Leaderboard: last stone weight (max-heap simulation)
  V.stones = {
    title: '🏆 Leaderboard — last stone weight (max-heap)',
    inputs: [['stones', 'stone weights', 'nums']],
    frames(a) {
      cap(a.stones, 12, 'stones');
      if (!a.stones.length) throw new Error('Add some stones.');
      const H = mkHeap((x, y) => x > y), F = [];
      a.stones.forEach((x) => H.push(x));
      F.push({ h: H.h.slice(), msg: 'Every stone goes into a MAX-heap: the heaviest is always on top, ready to grab in O(1).' });
      while (H.size() > 1) {
        const y = H.pop(), x = H.pop();
        if (y > x) H.push(y - x);
        F.push({ h: H.h.slice(), smash: `${y} vs ${x}`, msg: `Pop the two heaviest: <b>${y}</b> and <b>${x}</b>. ${y === x ? 'Equal → both vanish.' : `${y} − ${x} = <b>${y - x}</b> goes back into the heap.`}` });
      }
      F.push({ h: H.h.slice(), done: true, msg: `Last stone: <b>${H.size() ? H.top() : 0}</b>. Each smash costs O(log n) → O(n log n) total.` });
      return F;
    },
    render(f) {
      return el('div', { class: 'vsplit' }, heapBox('🏆 max-heap (top = heaviest)', f.h, (x) => x, f.done ? 'hit' : 'gate'), f.smash ? stats(['last smash', f.smash, 'warn']) : '');
    },
  };

  // ───────── Radar + Leaderboard: top k frequent
  V.topk = {
    title: '📡 Radar + 🏆 Leaderboard — top k frequent',
    inputs: [['nums', 'nums', 'nums'], ['k', 'k', 'num']],
    frames(a) {
      cap(a.nums, 16, 'nums');
      const cnt = new Map(), F = [];
      a.nums.forEach((x) => cnt.set(x, (cnt.get(x) || 0) + 1));
      if (!(a.k >= 1 && a.k <= cnt.size)) throw new Error(`k must be between 1 and ${cnt.size} (the number of distinct values).`);
      F.push({ cnt: [...cnt], h: [], msg: `Job 1, <b>count</b> with the 📡 radar: ${[...cnt].map(([v, c]) => `${v}×${c}`).join(', ')}.` });
      const H = mkHeap((x, y) => x[1] < y[1]);
      for (const [v, c] of cnt) {
        H.push([v, c]);
        let msg = `Push ${v} (seen ${c}×) into the min-heap.`, hot = v;
        if (H.size() > a.k) { const [ov, oc] = H.pop(); msg += ` Size > ${a.k} → kick out the LEAST frequent: <b>${ov}</b> (${oc}×).`; }
        F.push({ cnt: [...cnt], h: H.h.slice(), hot, msg });
      }
      F.push({ cnt: [...cnt], h: H.h.slice(), done: true, msg: `The heap holds the top ${a.k}: <b>${H.h.map((x) => x[0]).join(', ')}</b>. O(n log k).` });
      return F;
    },
    render(f) {
      return el('div', { class: 'vsplit' }, table('📡 value → count', f.cnt, f.hot), heapBox('🏆 min-heap by count (top = weakest)', f.h, ([v, c]) => `${v}×${c}`, f.done ? 'hit' : 'gate'));
    },
  };

  // ───────── Leaderboard: k closest points (max-heap of size k)
  V.kclosest = {
    title: '🏆 Leaderboard — k closest points (max-heap of size k)',
    inputs: [['points', 'points x,y; x,y; …', 'str'], ['k', 'k', 'num']],
    frames(a) {
      const pts = String(a.points).split(';').map((p) => p.match(/-?\d+/g)).filter(Boolean).map((m) => { if (m.length !== 2) throw new Error('Write each point as x,y and separate points with ";".'); return m.map(Number); });
      cap(pts, 10, 'points');
      if (!(a.k >= 1 && a.k <= pts.length)) throw new Error(`k must be between 1 and ${pts.length}.`);
      a._pts = pts;
      const d = (p) => p[0] * p[0] + p[1] * p[1], H = mkHeap((x, y) => x.d > y.d), F = [];
      F.push({ i: -1, h: [], msg: 'Distance² = x² + y² (no square root needed: it keeps the same order). Keep the k closest in a MAX-heap: its top is the farthest, the one to kick out.' });
      pts.forEach((p, i) => {
        H.push({ p, d: d(p) });
        let msg = `(${p}) has distance² ${d(p)} → push.`;
        if (H.size() > a.k) { const o = H.pop(); msg += ` Size > ${a.k} → kick out the FARTHEST: <b>(${o.p})</b>, distance² ${o.d}.`; }
        F.push({ i, h: H.h.slice(), msg });
      });
      F.push({ i: -1, h: H.h.slice(), done: true, msg: `The ${a.k} closest: <b>${H.h.map((x) => `(${x.p})`).join(' ')}</b>. O(n log k).` });
      return F;
    },
    render(f, a) {
      return el('div', { class: 'vsplit' },
        el('div', null, row(a._pts.map((p) => `(${p})`), { cls: (k) => (k === f.i ? 'cur' : k < f.i || f.i === -1 ? 'seen' : ''), sub: (k) => 'd²=' + (a._pts[k][0] ** 2 + a._pts[k][1] ** 2) })),
        heapBox('🏆 max-heap by distance (top = farthest)', f.h, (x) => `(${x.p})`, f.done ? 'hit' : 'gate'));
    },
  };

  // ───────── Leaderboard ×2: median of a stream
  V.median = {
    title: '🏆🏆 Two heaps — running median',
    inputs: [['nums', 'stream of numbers', 'nums']],
    frames(a) {
      cap(a.nums, 12, 'numbers');
      const low = mkHeap((x, y) => x > y), high = mkHeap((x, y) => x < y), F = [];
      const med = () => (low.size() > high.size() ? low.top() : (low.top() + high.top()) / 2);
      const snap = (o) => F.push({ low: low.h.slice(), high: high.h.slice(), ...o });
      snap({ i: -1, msg: '<b>low</b> = max-heap holding the smaller half (top = its biggest). <b>high</b> = min-heap holding the bigger half (top = its smallest). The median lives between the two tops.' });
      a.nums.forEach((x, i) => {
        low.push(x);
        const moved = low.pop();
        high.push(moved);
        let msg = `Add <b>${x}</b>: push into low, then move low's top (${moved}) to high, so every low ≤ every high.`;
        if (high.size() > low.size()) { const m = high.pop(); low.push(m); msg += ` high got bigger → move ${m} back to low.`; }
        const m = med();
        msg += ` Median = ${low.size() > high.size() ? `low's top = <b>${m}</b>` : `(${low.top()} + ${high.top()}) / 2 = <b>${m}</b>`}.`;
        snap({ i, median: m, msg });
      });
      snap({ i: -1, done: true, median: a.nums.length ? med() : '—', msg: `Final median: <b>${a.nums.length ? med() : '—'}</b>. Each add is O(log n); reading the median is O(1).` });
      return F;
    },
    render(f, a) {
      return el('div', null,
        row(a.nums, { label: 'stream', cls: (k) => (k === f.i ? 'cur' : k < f.i || f.i === -1 ? 'seen' : '') }),
        el('div', { class: 'vsplit' }, heapBox('⬇️ low (max-heap)', f.low), heapBox('⬆️ high (min-heap)', f.high), f.median != null ? stats(['median', f.median, 'good']) : ''));
    },
  };

  // ───────── generic stepper UI
  function parse(def, vals) {
    const out = {};
    for (const [key, , type] of def.inputs) {
      const v = vals[key];
      out[key] = type === 'nums' ? nums(v) : type === 'num' ? Number(v) : type === 'grid' ? String(v).trim().split(/\n|\s*[|;/]\s*/).map((r) => r.trim()).filter(Boolean) : String(v);
    }
    return out;
  }

  DQ.mountViz = function (id, override = {}) {
    const def = V[id];
    const vals = {};
    def.inputs.forEach(([key, , , ]) => (vals[key] = override[key] ?? defaults[id][key]));
    const stage = el('div', { class: 'vstage' });
    const msg = el('div', { class: 'vmsg' });
    const counter = el('span', { class: 'vcount' });
    const bar = el('div', { class: 'vprog-fill' });
    let frames = [], k = 0, timer = null, args = {}, speed = 900;

    const form = el('form', { class: 'vform', onsubmit: (e) => { e.preventDefault(); def.inputs.forEach(([key]) => (vals[key] = form.elements[key].value)); build(); } },
      def.inputs.map(([key, label, type]) => el('label', null, el('span', null, label),
        type === 'grid' ? el('textarea', { name: key, rows: 4, spellcheck: 'false' }, vals[key]) : el('input', { name: key, value: vals[key], spellcheck: 'false' }))),
      el('button', { class: 'btn sm', type: 'submit' }, '↻ Run with my input'));

    const playBtn = el('button', { class: 'btn icon', title: 'Play / pause (space)', onclick: () => (timer ? stop() : play()) }, '▶');
    const go = (n) => { k = Math.max(0, Math.min(frames.length - 1, n)); draw(); };
    function stop() { clearInterval(timer); timer = null; playBtn.textContent = '▶'; }
    function play() {
      if (k >= frames.length - 1) k = 0;
      playBtn.textContent = '⏸';
      timer = setInterval(() => { if (k >= frames.length - 1) return stop(); go(k + 1); }, speed);
      draw();
    }
    function draw() {
      const f = frames[k];
      stage.replaceChildren(f.err ? el('div', { class: 'vtable-empty' }, '—') : def.render(f, args));
      msg.innerHTML = f.msg;
      counter.textContent = `step ${k + 1} / ${frames.length}`;
      bar.style.width = ((k + 1) / frames.length) * 100 + '%';
    }
    function build() {
      stop();
      try { args = parse(def, vals); frames = def.frames(args); if (!frames.length) throw new Error('Nothing to show.'); }
      catch (e) { frames = [{ err: true, msg: '⚠️ ' + esc(e.message) }]; }
      k = 0; draw();
    }
    const speedSel = el('select', { class: 'vspeed', onchange: (e) => { speed = +e.target.value; if (timer) { stop(); play(); } } },
      [['1500', '🐢 slow'], ['900', 'normal'], ['400', '🐇 fast']].map(([v, t]) => el('option', { value: v, selected: v === '900' }, t)));

    const root = el('div', { class: 'viz', tabindex: 0, onkeydown: (e) => {
      if (e.target.closest('form')) return;
      if (e.key === 'ArrowRight') { stop(); go(k + 1); e.preventDefault(); }
      if (e.key === 'ArrowLeft') { stop(); go(k - 1); e.preventDefault(); }
      if (e.key === ' ') { timer ? stop() : play(); e.preventDefault(); }
    } },
      el('div', { class: 'viz-head' }, el('div', { class: 'viz-title' }, def.title), el('div', { class: 'viz-hint' }, '← → to step · space to play')),
      form, stage, msg,
      el('div', { class: 'vprog' }, bar),
      el('div', { class: 'vctrl' },
        el('button', { class: 'btn icon', title: 'Restart', onclick: () => { stop(); go(0); } }, '⏮'),
        el('button', { class: 'btn icon', title: 'Back', onclick: () => { stop(); go(k - 1); } }, '◀'),
        playBtn,
        el('button', { class: 'btn icon', title: 'Next', onclick: () => { stop(); go(k + 1); } }, '▶▏'),
        el('button', { class: 'btn icon', title: 'Jump to end', onclick: () => { stop(); go(frames.length - 1); } }, '⏭'),
        counter, el('span', { class: 'grow' }), speedSel));
    build();
    return root;
  };

  // default inputs for each visualizer
  const defaults = {
    pairs: { nums: '11,15,2,6,13,8,7', target: '9' },
    twosum: { nums: '11,15,2,6,13,8,7', target: '9' },
    stock: { prices: '7,1,5,3,6,4' },
    pincer: { nums: '1,3,4,6,8,11', target: '10' },
    window: { s: 'abcabcbb' },
    bsearch: { nums: '1,3,5,7,9,11,13,15,17,19', target: '13' },
    koko: { piles: '3,6,7,11', h: '8' },
    prefix: { nums: '1,2,1,-1,2,3', k: '3' },
    stack: { s: '{[()]}(' },
    mono: { temps: '73,74,75,71,69,72,76,73' },
    cycle: { vals: '3,2,0,-4,5,7', pos: '1' },
    grid: { grid: '11000\n11000\n00100\n00011' },
    subsets: { nums: '1,2,3' },
    stairs: { n: '7' },
    rob: { nums: '2,7,9,3,1' },
    heap: { nums: '3,2,1,5,6,4', k: '2' },
    clone: { edges: '1-2, 2-3, 3-4, 4-1', start: '1' },
    rot: { grid: '211\n110\n011' },
    topo: { n: '6', edges: '0>1, 0>2, 1>3, 2>3, 3>4, 5>4' },
    unionfind: { edges: '1-2, 2-3, 3-4, 1-4, 1-5' },
    dijkstra: { n: '5', edges: '1>2:4, 1>3:1, 3>2:2, 2>4:1, 3>4:5, 4>5:3', src: '1' },
    trie: { words: 'apple, app, apt, bat, bath', query: 'ap' },
    merge: { intervals: '1-3, 8-10, 2-6, 15-18, 17-20, 4-5' },
    insert: { intervals: '1-2, 3-5, 6-7, 8-10, 12-16', new: '4-8' },
    erase: { intervals: '1-5, 2-3, 3-4, 4-6, 5-7, 1-2' },
    treedepth: { tree: '3,9,20,null,null,15,7' },
    treeinvert: { tree: '4,2,7,1,3,6,9' },
    treelevels: { tree: '3,9,20,null,null,15,7' },
    treebst: { tree: '8,4,12,2,6,10,14,null,null,5,9' },
    treediam: { tree: '1,2,null,3,4,5,null,null,6' },
    stones: { stones: '2,7,4,1,8,1' },
    topk: { nums: '1,1,1,2,2,3,4,4,4,4,5', k: '2' },
    kclosest: { points: '1,3; -2,2; 5,-1; 0,2; 3,3', k: '2' },
    median: { nums: '5,15,1,3,8,7' },
  };
})();
