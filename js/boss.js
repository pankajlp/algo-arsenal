// The workbench (code editor + test results), and the Boss Fights pages.
(function () {
  const { el, esc } = DQ;
  const P = () => DQ.progress;
  const mem = {
    get(k) { try { return JSON.parse(localStorage.getItem('aa-' + k)); } catch { return null; } },
    set(k, v) { try { v == null ? localStorage.removeItem('aa-' + k) : localStorage.setItem('aa-' + k, JSON.stringify(v)); } catch {} },
  };
  const show = (v) => { const s = JSON.stringify(v); return s === undefined ? 'nothing' : s.length > 220 ? s.slice(0, 220) + '…' : s; };

  // ───────── workbench: editor, language tabs, Run, results
  DQ.workbench = ({ id, starter, spec, params, refJs, onPass }) => {
    const draftKey = (l) => `code-${id}-${l}`;
    let lang = DQ.lang || mem.get('lang') || 'python', busy = false;
    const ed = el('textarea', { class: 'editor', spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', wrap: 'off', 'aria-label': 'Your code. Press Escape, then Tab, to leave the editor' });
    const out = el('div', { class: 'judge-out', role: 'status' });
    const tabs = el('div', { class: 'code-tabs' });
    const load = () => {
      ed.value = mem.get(draftKey(lang)) ?? starter[lang];
      size();
      tabs.querySelectorAll('.tab').forEach((t) => { t.classList.toggle('on', t.dataset.l === lang); t.setAttribute('aria-pressed', t.dataset.l === lang); });
    };
    const size = () => { ed.rows = Math.max(10, Math.min(28, ed.value.split('\n').length + 1)); };
    const put = (s) => { ed.setRangeText(s, ed.selectionStart, ed.selectionEnd, 'end'); ed.dispatchEvent(new Event('input')); };
    let escaped = false; // Esc then Tab leaves the editor, so keyboard users aren't trapped
    ed.addEventListener('input', () => { mem.set(draftKey(lang), ed.value === starter[lang] ? null : ed.value); size(); });
    ed.addEventListener('keydown', (e) => {
      const unit = lang === 'python' ? '    ' : '  ';
      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); run(); }
      else if (e.key === 'Escape') { escaped = true; return; }
      else if (e.key === 'Tab' && !escaped && !e.shiftKey) { e.preventDefault(); put(unit); }
      else if (e.key === 'Enter') {
        const line = ed.value.slice(0, ed.selectionStart).split('\n').pop();
        e.preventDefault(); put('\n' + line.match(/^\s*/)[0] + (/[:{([]\s*$/.test(line) ? unit : ''));
      }
      escaped = false;
    });
    [['python', 'Python'], ['javascript', 'JavaScript']].forEach(([l, t]) => tabs.append(el('button', { class: 'tab', type: 'button', 'data-l': l, onclick: () => { if (busy) return; lang = l; DQ.lang = l; mem.set('lang', l); out.replaceChildren(); load(); } }, t)));
    const runBtn = el('button', { class: 'btn', type: 'button', onclick: () => run() }, '▶ Run tests');
    const reset = el('button', { class: 'btn ghost sm', type: 'button', onclick: () => { if (ed.value === starter[lang] || confirm('Replace your code with the empty starter?')) { ed.value = starter[lang]; ed.dispatchEvent(new Event('input')); out.replaceChildren(); } } }, 'Reset');
    tabs.append(el('span', { class: 'grow' }), reset);

    const note = (cls, ...kids) => el('div', { class: 'fb show ' + cls }, ...kids);
    const io = (label, v) => el('div', { class: 'io' }, el('span', null, label), el('pre', null, v));
    const input = (c) => (spec.cls ? c.args.map(([m, ...a]) => `${m}(${a.map(show).join(', ')})`).join('\n') : c.args.map((a, i) => `${params ? params[i] : 'input ' + (i + 1)} = ${show(a)}`).join('\n'));
    async function run() {
      if (busy) return;
      busy = true; runBtn.disabled = true;
      const status = el('p', { class: 'muted' }, 'Running tests…');
      out.replaceChildren(status);
      const code = ed.value, all = DQ.expand(spec, refJs), small = all.filter((c) => !c.big), big = all.filter((c) => c.big);
      const say = (s) => (status.textContent = s);
      let r = await DQ.judge(lang, code, spec, small, say), stage = small, passed = r.results.filter((x) => x.ok).length;
      const logs = r.logs;
      if (passed === small.length && big.length) { say('Small tests pass. Trying the large one…'); r = await DQ.judge(lang, code, spec, big, () => {}); stage = big; passed += r.results.filter((x) => x.ok).length; }
      busy = false; runBtn.disabled = false;
      const bad = r.results.findIndex((x) => !x.ok), kids = [];
      if (passed === all.length) {
        kids.push(note('good', el('b', null, `✅ All ${all.length} tests pass`), big.length ? `, including a large one (${r.results[0].ms} ms).` : '.'));
      } else if (r.timeout) {
        kids.push(stage === big
          ? note('bad', el('b', null, '🐢 Right answers, but too slow. '), `Every small test passes, but the large one ran past ${r.timeout} seconds. Which work does your code repeat?`)
          : note('bad', el('b', null, '⏱️ Stopped after ' + r.timeout + ' seconds. '), 'That usually means a loop that never ends. Check that something changes on every pass.'));
      } else if (r.error) kids.push(note('bad', el('b', null, 'Your code didn\'t start. '), el('pre', { class: 'err' }, r.error)));
      else {
        const x = r.results[bad], c = stage[bad];
        kids.push(note('bad', el('b', null, stage === big ? '❌ Wrong answer on the large test' : `❌ Test ${bad + 1} of ${all.length}`), stage === big ? el('p', null, 'The small tests pass, so look for something that only shows up at size: very deep recursion, or numbers too big for bit operations.') : '',
          stage === big ? '' : io('Input', input(c)), stage === big ? '' : io('Expected', show(c.want)), x.error ? el('pre', { class: 'err' }, x.error) : stage === big ? '' : io('Your answer', show(x.got))));
      }
      if (logs) kids.push(el('div', { class: 'judge-log' }, io('Printed', logs)));
      out.replaceChildren(...kids);
      if (passed === all.length && onPass) onPass(lang);
    }
    load();
    return el('div', { class: 'workbench' }, el('div', { class: 'code-box' }, tabs, ed), el('div', { class: 'step-foot' }, runBtn, DQ.kbd('⌘', '↵')), out);
  };

  // ───────── Boss progress: bosses[id] = { stars, at }. A beaten boss comes back for a rematch.
  const rec = (id) => (P().bosses || {})[id];
  const DAY = 864e5;
  const due = (id) => { const r = rec(id); return r && Date.now() - r.at > (r.stars === 3 ? 7 : 2) * DAY; };
  DQ.bossStats = () => ({ beaten: DQ.BOSSES.filter((b) => rec(b.id)).length, clean: DQ.BOSSES.filter((b) => (rec(b.id) || {}).stars === 3).length, total: DQ.BOSSES.length });
  const stars = (n) => el('span', { class: 'stars', role: 'img', 'aria-label': n + ' of 3 stars' }, '★'.repeat(n), el('i', null, '★'.repeat(3 - n)));

  function list() {
    DQ.setCrumbs([['Boss Fights']]);
    const s = DQ.bossStats(), rematch = DQ.BOSSES.filter((b) => due(b.id));
    return el('div', null,
      el('header', { class: 'page-h' }, el('div', { class: 'eyebrow' }, 'No topic, no choices'), el('h1', null, '👹 Boss Fights'),
        el('p', { class: 'lead' }, 'Original problems you won\'t find on LeetCode. Nobody tells you which weapon fits. You commit to a plan, write the code, and hidden tests decide.'),
        el('div', { class: 'row-gap' }, el('span', { class: 'badge' }, `${s.beaten} of ${s.total} beaten`), el('span', { class: 'badge mastered' }, `★ ${s.clean} with no hints`), rematch.length ? el('span', { class: 'badge next' }, `${rematch.length} ready for a rematch`) : '')),
      el('div', { class: 'mission-grid', style: { marginTop: '24px' } }, DQ.BOSSES.map((b) => {
        const r = rec(b.id);
        return el('a', { class: 'mcard', href: '#/boss/' + b.id },
          el('div', { class: 'mcard-top' }, DQ.ui.diffBadge(b.diff), el('span', { class: 'grow' }), r ? stars(r.stars) : ''),
          el('h3', null, b.emoji + ' ' + b.title),
          el('p', null, el('span', { html: b.statement.split('. ')[0].replace(/<[^>]+>/g, '') + '.' })),
          el('div', { class: 'mcard-foot' }, due(b.id) ? el('span', { class: 'badge next' }, '↻ Rematch') : r ? el('span', { class: 'done-tag' }, '✓ Beaten') : el('span', { class: 'mystery' }, 'Not beaten yet')));
      })));
  }

  function fight(id) {
    const b = DQ.B[id];
    if (!b) return DQ.ui.notFound();
    DQ.setCrumbs([['Boss Fights', '#/boss'], [b.title]]);
    const key = 'boss-' + id;
    const st = Object.assign({ w: '', plan: '', locked: false, hints: 0, gaveUp: false }, mem.get(key));
    const keep = () => mem.set(key, st);
    const right = el('div', { class: 'steps' });
    const again = () => { mem.set(key, null); ['python', 'javascript'].forEach((l) => mem.set(`code-boss-${id}-${l}`, null)); DQ.route(); };

    // 1. plan first
    const note = el('p', { class: 'muted small' });
    const pick = el('select', { class: 'input', 'aria-label': 'Weapon', onchange: () => { st.w = pick.value; keep(); ready(); } }, el('option', { value: '' }, 'Choose a weapon…'), DQ.WEAPONS.map((w) => el('option', { value: w.id, selected: st.w === w.id }, `${w.emoji} ${w.name} (${w.real})`)));
    const plan = el('textarea', { class: 'scratch', rows: 4, 'aria-label': 'Your plan', placeholder: 'What would brute force do? What work does it repeat? What will you do instead?', oninput: () => { st.plan = plan.value; keep(); ready(); } }, st.plan);
    const lock = el('button', { class: 'btn', onclick: () => { st.locked = true; keep(); draw(); right.lastChild.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }, 'Lock in my plan →');
    const ready = () => { const ok = st.w && st.plan.trim().length >= 20; lock.disabled = !ok; note.textContent = ok ? '' : 'Choose a weapon and write a sentence or two. A wrong plan is fine; you can change your mind while coding.'; };
    const planCard = () => el('article', { class: 'step' + (st.locked ? ' done' : ' active') }, el('div', { class: 'step-h' }, el('span', { class: 'step-phase' }, '🧭 1. Plan')),
      st.locked ? [el('p', null, 'Your pick: ', DQ.ui.wchip(st.w)), el('p', { class: 'plan-text' }, st.plan)]
        : [el('div', { class: 'step-q' }, 'Work a small example by hand first. Then commit.'), pick, el('div', { style: { height: '10px' } }), plan, el('div', { class: 'step-foot' }, lock), note]);

    // 2. hints
    const hintBox = el('article', { class: 'step' });
    const drawHints = () => {
      const left = b.hints.length - st.hints, over = rec(id) || st.gaveUp;
      hintBox.replaceChildren(el('div', { class: 'step-h' }, el('span', { class: 'step-phase' }, '🪜 Stuck?'), el('span', { class: 'step-n' }, `${st.hints} / ${b.hints.length} hints`)),
        ...b.hints.slice(0, st.hints).map((h, i) => el('div', { class: 'hint' }, el('b', null, i + 1), el('div', { html: h }))),
        el('div', { class: 'step-foot' },
          left ? el('button', { class: 'btn ghost', onclick: () => { st.hints++; keep(); drawHints(); } }, st.hints ? 'Next hint' : 'Give me a nudge') : '',
          !left && !over ? el('button', { class: 'btn ghost', onclick: () => { st.gaveUp = true; keep(); draw(); right.lastChild.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }, 'Show the solution') : '',
          !over ? el('span', { class: 'muted small' }, left ? 'Three stars needs no hints. Two stars allows two.' : 'After seeing the solution, a win is worth one star.') : ''));
    };

    // 3. debrief
    const debrief = () => {
      const r = rec(id), hit = b.w.includes(st.w);
      return el('article', { class: 'step finale', style: { '--w': DQ.W[b.w[0]].color } },
        el('div', { class: 'finale-top' }, el('div', { class: 'big-e' }, st.won ? '🏆' : '📖'), el('div', null, el('h2', null, st.won ? 'Boss beaten!' : 'The solution'), st.won ? stars(r.stars) : el('p', { class: 'muted', style: { margin: 0 } }, 'Read it, close it, then write it from memory above.'))),
        el('div', { class: 'takeaway' }, el('div', { class: 'mini-h' }, 'What it really was'), el('div', { class: 'row-wrap', style: { marginBottom: '10px' } }, b.w.map((w) => DQ.ui.wchip(w, { real: true }))), el('p', { html: b.why }),
          st.w ? el('p', { class: 'muted small', style: { margin: 0 } }, hit ? `You picked ${DQ.W[st.w].name} before writing any code. Good read.` : `You first picked ${DQ.W[st.w].name}. Which words in the problem point to ${DQ.W[b.w[0]].name} instead?`) : ''),
        DQ.codeBlock(b.code),
        el('div', { class: 'row-gap', style: { marginTop: '16px' } }, el('a', { class: 'btn', href: '#/boss' }, 'More bosses →'), el('a', { class: 'btn ghost', href: '#/weapon/' + b.w[0] }, 'Study the weapon'), el('button', { class: 'btn ghost', onclick: again }, '↻ Start over')));
    };
    const win = () => {
      if (st.won) return;
      const n = st.gaveUp ? 1 : st.hints === 0 ? 3 : st.hints <= 2 ? 2 : 1, old = rec(id);
      P().bosses = Object.assign({}, P().bosses, { [id]: { stars: n, at: Date.now() } });
      st.won = true; keep(); DQ.save();
      if (!old || n > old.stars) DQ.addXP(n * 40 - (old ? old.stars * 40 : 0));
      DQ.updateXP();
      drawHints(); right.querySelector('.finale')?.remove(); right.append(debrief());
      right.lastChild.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    const bench = DQ.workbench({ id: 'boss-' + id, starter: DQ.bossStarter(b), spec: b.spec, params: b.params, refJs: b.code.javascript, onPass: win });
    const draw = () => {
      right.replaceChildren(planCard());
      if (st.locked) { drawHints(); right.append(el('article', { class: 'step' + (st.won ? '' : ' active') }, el('div', { class: 'step-h' }, el('span', { class: 'step-phase' }, '💻 2. Code it')), bench), hintBox); }
      if (st.locked && (st.gaveUp || st.won)) right.append(debrief());
      ready();
    };
    if (st.won && !rec(id)) { st.won = false; keep(); }
    draw();
    return el('div', { class: 'mission-layout' },
      el('aside', { class: 'm-aside', 'aria-label': 'Problem' }, el('a', { class: 'muted small', href: '#/boss' }, '← All bosses'), el('h1', null, b.emoji + ' ' + b.title),
        el('div', { class: 'm-meta' }, DQ.ui.diffBadge(b.diff), due(id) ? el('button', { class: 'btn ghost sm', onclick: again }, '↻ Rematch from scratch') : ''),
        el('div', { class: 'm-card' }, el('p', { html: b.statement }), b.examples.map((x) => el('pre', { class: 'example' }, x)), el('div', { class: 'mini-h', style: { marginTop: '14px' } }, 'Limits'), el('ul', { class: 'limits' }, b.limits.map((x) => el('li', null, x))))),
      right);
  }
  DQ.pages = [[/^#\/boss$/, list], [/^#\/boss\/([\w-]+)$/, fight]];
})();
