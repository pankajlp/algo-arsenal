// App shell: theme, toasts, progress panel, breadcrumbs, ⌘K search palette and keyboard shortcuts.
(function () {
  const { el, esc } = DQ;
  const P = () => DQ.progress;

  // ───────── progress helpers (shared by every page)
  DQ.cleared = () => DQ.MISSIONS.filter((m) => P().missions[m.id]).length;
  DQ.nextMission = () => DQ.MISSIONS.find((m) => !P().missions[m.id]) || null;
  DQ.topicOf = (missionId) => DQ.TOPICS.find((t) => t[2].includes(missionId)) || ['🎮', 'Missions', []];
  // new → studied (opened its page) → mastered (cleared a mission that uses it)
  DQ.mastery = (wid) => (DQ.MISSIONS.some((m) => m.w === wid && P().missions[m.id]) ? 'mastered' : P().weapons[wid] ? 'studied' : 'new');

  // ───────── theme: Light / Dark / Auto (follow the system)
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  const MODES = [['light', '☀️', 'Light'], ['dark', '🌙', 'Dark'], ['auto', '💻', 'Auto']];
  DQ.themeMode = () => document.documentElement.dataset.theme || 'auto';
  DQ.theme = () => document.documentElement.dataset.theme || (media.matches ? 'dark' : 'light');
  DQ.setTheme = (mode) => {
    if (mode === 'auto') delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = mode;
    try { mode === 'auto' ? localStorage.removeItem('aa-theme') : localStorage.setItem('aa-theme', mode); } catch {}
    drawTheme();
  };
  const drawTheme = () => {
    const mode = DQ.themeMode();
    document.querySelectorAll('[data-theme-seg]').forEach((box) => {
      if (!box.children.length) {
        box.setAttribute('role', 'radiogroup');
        box.setAttribute('aria-label', 'Color theme');
        MODES.forEach(([m, icon, label]) => box.append(el('button', { type: 'button', role: 'radio', 'data-mode': m, title: m === 'auto' ? 'Follow your system setting' : label + ' mode' }, el('span', { 'aria-hidden': 'true' }, icon), label)));
      }
      box.querySelectorAll('button').forEach((b) => { const on = b.dataset.mode === mode; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    });
    const dark = DQ.theme() === 'dark';
    document.querySelectorAll('[data-theme-menu]').forEach((b) => {
      b.textContent = mode === 'auto' ? '💻' : dark ? '🌙' : '☀️';
      b.setAttribute('aria-label', `Theme: ${mode === 'auto' ? `Auto (${dark ? 'dark' : 'light'} now)` : dark ? 'Dark' : 'Light'}. Change theme`);
      b.title = 'Light / Dark / Auto';
    });
  };
  const pop = () => document.querySelector('.theme-pop');
  const closePop = () => { const p = pop(); if (p && !p.hidden) { p.hidden = true; document.querySelector('[data-theme-menu]').setAttribute('aria-expanded', 'false'); } };
  document.addEventListener('click', (e) => {
    const seg = e.target.closest('[data-theme-seg] button');
    if (seg) { DQ.setTheme(seg.dataset.mode); closePop(); return; }
    const menu = e.target.closest('[data-theme-menu]');
    if (menu) {
      const p = pop(), open = p.hidden;
      p.hidden = !open; menu.setAttribute('aria-expanded', String(open));
      if (open) p.querySelector('button.on')?.focus();
      return;
    }
    if (!e.target.closest('.theme-pop')) closePop();
    if (e.target.closest('[data-open-palette]')) openPalette();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closePop(); });
  media.addEventListener && media.addEventListener('change', drawTheme);

  // ───────── toasts
  DQ.toast = ({ icon = '✨', title, body = '', kind = '' }) => {
    const t = el('div', { class: 'toast ' + kind }, el('span', { class: 'toast-i' }, icon), el('div', null, el('b', null, title), body ? el('p', null, body) : ''));
    document.getElementById('toasts').append(t);
    setTimeout(() => t.classList.add('out'), 3600);
    setTimeout(() => t.remove(), 4000);
  };
  const baseAddXP = DQ.addXP;
  DQ.addXP = (n, anchor) => {
    const before = DQ.rank(P().xp).name;
    baseAddXP(n, anchor);
    const after = DQ.rank(P().xp);
    if (after.name !== before) DQ.toast({ icon: after.icon, title: `Rank up: ${after.name}!`, body: after.next ? `Next rank at ${after.next} XP.` : 'Top rank reached. Legendary.', kind: 'gold' });
  };

  // ───────── progress panel (sidebar) + XP chip (top bar)
  DQ.updateXP = () => {
    const xp = P().xp, r = DQ.rank(xp);
    const pct = r.next ? ((xp - r.floor) / (r.next - r.floor)) * 100 : 100;
    const bar = () => el('span', { class: 'xpbar', role: 'progressbar', 'aria-valuenow': Math.round(pct), 'aria-valuemin': 0, 'aria-valuemax': 100 }, el('span', { style: { width: pct + '%' } }));
    document.getElementById('xp').replaceChildren(el('span', { class: 'xp-chip', title: `${r.name} · ${xp} XP` }, r.icon, el('b', null, xp), el('small', null, 'XP')));
    const nxt = DQ.nextMission();
    document.getElementById('side-progress').replaceChildren(
      el('div', { class: 'sp-rank' }, el('span', { class: 'sp-icon' }, r.icon), el('div', null, el('b', null, r.name), el('small', null, r.next ? `${r.next - xp} XP to ${r.nextName}` : 'Max rank'))),
      bar(),
      el('div', { class: 'sp-stats' },
        el('div', null, el('b', null, `${DQ.cleared()}/${DQ.MISSIONS.length}`), el('small', null, 'missions')),
        el('div', null, el('b', null, DQ.WEAPONS.filter((w) => DQ.mastery(w.id) === 'mastered').length), el('small', null, 'mastered')),
        el('div', null, el('b', null, P().trainer.best), el('small', null, 'best streak'))),
      nxt ? el('a', { class: 'sp-next', href: '#/mission/' + nxt.id }, el('small', null, 'Up next'), el('span', null, nxt.title + ' →')) : '');
  };

  // ───────── breadcrumbs
  DQ.setCrumbs = (list) => {
    document.title = list.length && list[0][0] !== 'Home' ? `${list[list.length - 1][0]} · Algo Arsenal` : 'Algo Arsenal';
    const box = document.getElementById('crumbs');
    box.replaceChildren(...list.flatMap(([label, href], i) => [
      i ? el('span', { class: 'crumb-sep', 'aria-hidden': 'true' }, '/') : '',
      href && i < list.length - 1 ? el('a', { href }, label) : el('span', { 'aria-current': i === list.length - 1 ? 'page' : null }, label),
    ]));
  };

  // ───────── ⌘K palette
  const PAGES = [
    ['🏠', 'Home', 'Your dashboard', '#/'], ['🧠', 'Mindset', 'Battle Plan, constraints, weapon chooser', '#/mindset'],
    ['🗡️', 'Arsenal', 'All weapons', '#/arsenal'], ['🎮', 'Missions', 'LeetCode problems, step by step', '#/missions'],
    ['⚡', 'Signal Trainer', 'Spot the weapon in seconds', '#/trainer'], ['🔬', 'Problem Decoder', 'Paste any problem', '#/decoder'], ['👹', 'Boss Fights', 'Unlabeled problems, your own code', '#/boss'],
  ];
  let index = null;
  const buildIndex = () => (index = [
    ...PAGES.map(([icon, title, sub, href]) => ({ kind: 'Page', icon, title, sub, href, hay: (title + ' ' + sub).toLowerCase() })),
    ...MODES.map(([m, icon, label]) => ({ kind: 'Setting', icon, title: `${label} mode`, sub: m === 'auto' ? 'Theme: follow your system' : `Theme: always ${label.toLowerCase()}`, run: () => DQ.setTheme(m), hay: `theme appearance ${label} mode dark light auto system color`.toLowerCase() })),
    ...DQ.WEAPONS.map((w) => ({ kind: 'Weapon', icon: w.emoji, title: w.name, sub: w.real, href: '#/weapon/' + w.id, hay: [w.name, w.real, w.tagline, ...w.signals].join(' ').toLowerCase() })),
    ...DQ.BOSSES.map((b) => ({ kind: 'Boss', icon: b.emoji, title: b.title, sub: 'Boss Fight · ' + b.diff, href: '#/boss/' + b.id, hay: ('boss fight ' + b.title + ' ' + b.diff).toLowerCase() })),
    // Missions never index their weapon — that would spoil the "weapon hidden" puzzle.
    ...DQ.MISSIONS.map((m) => ({ kind: 'Mission', icon: P().missions[m.id] ? '✅' : '🎮', title: m.title, sub: `LC ${m.lc} · ${m.diff} · ${DQ.topicOf(m.id)[1]}`, href: '#/mission/' + m.id, hay: [m.title, 'lc ' + m.lc, m.lc, m.diff, DQ.topicOf(m.id)[1]].join(' ').toLowerCase() })),
  ]);
  const search = (q) => {
    const toks = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!toks.length) {
      const nxt = DQ.nextMission();
      return [...(nxt ? [{ kind: 'Continue', icon: '▶️', title: nxt.title, sub: 'Next mission', href: '#/mission/' + nxt.id }] : []), ...index.filter((i) => i.kind === 'Page')];
    }
    return index.filter((i) => toks.every((t) => i.hay.includes(t)))
      .map((i) => ({ i, s: (i.title.toLowerCase().startsWith(toks[0]) ? 0 : i.title.toLowerCase().includes(toks[0]) ? 1 : 2) + (i.kind === 'Page' ? -0.5 : 0) }))
      .sort((a, b) => a.s - b.s).slice(0, 12).map((x) => x.i);
  };
  let pal = null;
  function openPalette() {
    if (pal) return;
    buildIndex();
    const input = el('input', { class: 'pal-input', placeholder: 'Search weapons, missions, pages…  (try "sorted", "graph", "LC 207")', 'aria-label': 'Search', autocomplete: 'off', spellcheck: 'false' });
    const list = el('div', { class: 'pal-list', role: 'listbox' });
    let results = [], sel = 0;
    const draw = () => {
      results = search(input.value);
      sel = Math.min(sel, Math.max(0, results.length - 1));
      let lastKind = '';
      list.replaceChildren(...(results.length ? results.flatMap((r, k) => {
        const head = r.kind !== lastKind ? el('div', { class: 'pal-group' }, r.kind === 'Continue' ? 'Continue' : r.kind === 'Setting' ? 'Settings' : r.kind === 'Boss' ? 'Boss Fights' : r.kind + 's') : null;
        lastKind = r.kind;
        return [head, el('a', { class: 'pal-item' + (k === sel ? ' on' : ''), href: r.href || '#', role: 'option', 'aria-selected': k === sel, onmouseenter: () => { sel = k; mark(); }, onclick: (ev) => { if (r.run) { ev.preventDefault(); r.run(); } close(); } },
          el('span', { class: 'pal-icon' }, r.icon), el('span', { class: 'pal-text' }, el('b', { html: hi(r.title) }), el('small', null, r.sub)), el('span', { class: 'pal-go' }, '↵'))];
      }) : [el('div', { class: 'pal-empty' }, `Nothing matches "${input.value}". Try a weapon name, a topic or a LeetCode number.`)]).filter(Boolean));
    };
    const hi = (t) => { const q = input.value.trim().split(/\s+/)[0]; if (!q) return esc(t); const i = t.toLowerCase().indexOf(q.toLowerCase()); return i < 0 ? esc(t) : esc(t.slice(0, i)) + '<mark>' + esc(t.slice(i, i + q.length)) + '</mark>' + esc(t.slice(i + q.length)); };
    const mark = () => list.querySelectorAll('.pal-item').forEach((n, k) => { n.classList.toggle('on', k === sel); n.setAttribute('aria-selected', k === sel); if (k === sel) n.scrollIntoView({ block: 'nearest' }); });
    input.addEventListener('input', () => { sel = 0; draw(); });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { sel = Math.min(results.length - 1, sel + 1); mark(); e.preventDefault(); }
      else if (e.key === 'ArrowUp') { sel = Math.max(0, sel - 1); mark(); e.preventDefault(); }
      else if (e.key === 'Enter' && results[sel]) { const r = results[sel]; close(); r.run ? r.run() : (location.hash = r.href); }
      else if (e.key === 'Escape') close();
    });
    pal = el('div', { class: 'pal-backdrop', onclick: (e) => { if (e.target === pal) close(); } },
      el('div', { class: 'pal', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Search' }, input, list,
        el('div', { class: 'pal-foot' }, el('span', null, el('kbd', null, '↑'), el('kbd', null, '↓'), ' move'), el('span', null, el('kbd', null, '↵'), ' open'), el('span', null, el('kbd', null, 'esc'), ' close'))));
    document.body.append(pal);
    draw();
    input.focus();
  }
  function close() { if (pal) { pal.remove(); pal = null; } }
  DQ.openPalette = openPalette;

  // ───────── keyboard: global shortcuts + per-page handler (DQ.pageKeys)
  const typing = (t) => t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal ? close() : openPalette(); return; }
    if (pal) return;
    if (typing(e.target) || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === '/') { e.preventDefault(); openPalette(); return; }
    if (DQ.pageKeys) DQ.pageKeys(e);
  });

  // Small "kbd" hint pill used by pages.
  DQ.kbd = (...keys) => el('span', { class: 'kbd-hint' }, keys.map((k) => (typeof k === 'string' && k.length <= 5 && k !== '–' ? el('kbd', null, k) : k)));

  drawTheme();
  if (/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent) === false) document.querySelectorAll('.search-btn kbd').forEach((k) => (k.textContent = 'Ctrl K'));
})();
