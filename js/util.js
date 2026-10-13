window.DQ = window.DQ || {};
(function () {
  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  DQ.esc = (s) => String(s).replace(/[&<>"']/g, (c) => ESC[c]);

  function build(n, attrs, kids) {
    if (attrs) for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'html') n.innerHTML = v;
      else if (k.startsWith('on') && typeof v === 'function') n.addEventListener(k.slice(2), v);
      else if (k === 'style' && typeof v === 'object') for (const [p, val] of Object.entries(v)) {
        if (p.startsWith('--')) n.style.setProperty(p, val); else n.style[p] = val;
      }
      else n.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat(Infinity)) {
      if (c == null || c === false) continue;
      n.append(c.nodeType ? c : document.createTextNode(String(c)));
    }
    return n;
  }
  DQ.el = (tag, attrs, ...kids) => build(document.createElement(tag), attrs, kids);
  DQ.svg = (tag, attrs, ...kids) => build(document.createElementNS('http://www.w3.org/2000/svg', tag), attrs, kids);

  DQ.shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };

  // ---------- progress (localStorage, safe) ----------
  const KEY = 'algo-arsenal-progress-v1';
  const blank = () => ({ xp: 0, missions: {}, weapons: {}, trainer: { best: 0, correct: 0, total: 0 } });
  DQ.progress = (() => {
    try { return Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || '{}')); }
    catch { return blank(); }
  })();
  DQ.save = () => { try { localStorage.setItem(KEY, JSON.stringify(DQ.progress)); } catch {} };
  DQ.resetProgress = () => { DQ.progress = blank(); DQ.save(); DQ.updateXP && DQ.updateXP(); };

  DQ.RANKS = [
    [0, 'Recruit', '🪖'], [100, 'Scout', '🔭'], [300, 'Soldier', '🛡️'],
    [600, 'Sharpshooter', '🎯'], [1000, 'Commander', '⭐'], [1600, 'Legend', '👑'],
  ];
  DQ.rank = (xp) => {
    let cur = DQ.RANKS[0], next = null;
    for (let i = 0; i < DQ.RANKS.length; i++) if (xp >= DQ.RANKS[i][0]) { cur = DQ.RANKS[i]; next = DQ.RANKS[i + 1] || null; }
    return { name: cur[1], icon: cur[2], floor: cur[0], next: next && next[0], nextName: next && next[1] };
  };
  DQ.addXP = (n, anchor) => {
    DQ.progress.xp += n; DQ.save(); DQ.updateXP && DQ.updateXP();
    if (anchor && anchor.getBoundingClientRect) {
      const r = anchor.getBoundingClientRect();
      const pop = DQ.el('div', { class: 'xp-pop', style: { left: r.left + r.width / 2 + 'px', top: r.top + window.scrollY + 'px' } }, `+${n} XP`);
      document.body.append(pop); setTimeout(() => pop.remove(), 1200);
    }
  };

  // ---------- tiny syntax highlighter ----------
  const KW = {
    python: 'def|return|if|elif|else|for|while|in|not|and|or|class|import|from|None|True|False|break|continue|pass|lambda|with|as|is|yield|nonlocal|global',
    javascript: 'function|return|if|else|for|while|of|in|const|let|var|new|class|null|true|false|break|continue|this|undefined',
  };
  DQ.hl = (code, lang) => {
    const comment = lang === 'python' ? '#.*' : '\\/\\/.*';
    const re = new RegExp(`(${comment})|("(?:[^"\\\\\\n]|\\\\.)*"|'(?:[^'\\\\\\n]|\\\\.)*'|\`[^\`]*\`)|\\b(${KW[lang]})\\b|\\b(\\d+)\\b`, 'g');
    let out = '', last = 0, m;
    while ((m = re.exec(code))) {
      out += DQ.esc(code.slice(last, m.index));
      const t = m[1] ? 'c' : m[2] ? 's' : m[3] ? 'k' : 'n';
      out += `<span class="t-${t}">${DQ.esc(m[0])}</span>`;
      last = m.index + m[0].length;
    }
    return out + DQ.esc(code.slice(last));
  };

  DQ.codeBlock = (code) => {
    const langs = Object.keys(code);
    let cur = DQ.lang && code[DQ.lang] ? DQ.lang : langs[0];
    const pre = DQ.el('pre', { class: 'code' });
    const tabs = DQ.el('div', { class: 'code-tabs' });
    const copy = DQ.el('button', { class: 'btn ghost sm', onclick: () => {
      navigator.clipboard && navigator.clipboard.writeText(code[cur]).then(() => { copy.textContent = 'Copied ✓'; setTimeout(() => (copy.textContent = 'Copy'), 1200); });
    } }, 'Copy');
    const draw = () => {
      pre.innerHTML = DQ.hl(code[cur], cur);
      tabs.querySelectorAll('.tab').forEach((t) => t.classList.toggle('on', t.dataset.l === cur));
    };
    langs.forEach((l) => tabs.append(DQ.el('button', { class: 'tab', 'data-l': l, onclick: () => { cur = l; DQ.lang = l; draw(); } }, l === 'python' ? 'Python' : 'JavaScript')));
    tabs.append(DQ.el('span', { class: 'grow' }), copy);
    const box = DQ.el('div', { class: 'code-box' }, tabs, pre);
    draw();
    return box;
  };
})();
