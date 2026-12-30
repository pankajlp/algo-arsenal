(function () {
  const { el, svg, esc, shuffle } = DQ;
  const app = document.getElementById('app');
  const P = () => DQ.progress;
  DQ.cleanup = [];

  // ───────── shared bits
  const wchip = (id, opts = {}) => {
    const w = DQ.W[id];
    return el(opts.plain ? 'span' : 'a', { class: 'wchip', href: opts.plain ? null : '#/weapon/' + id, style: { '--w': w.color } }, el('span', { class: 'wchip-e' }, w.emoji), el('span', null, w.name), opts.real ? el('small', null, w.real) : '');
  };
  const lcLink = (lc, slug, title) => el('a', { class: 'lclink', href: `https://leetcode.com/problems/${slug}/`, target: '_blank', rel: 'noopener' }, `LC ${lc} · ${title} ↗`);
  const section = (title, sub, ...kids) => el('section', { class: 'sec' }, el('h2', null, title), sub ? el('p', { class: 'sub' }, sub) : '', ...kids);
  const secId = (id, title, sub, ...kids) => el('section', { class: 'sec', id }, el('h2', null, title), sub ? el('p', { class: 'sub' }, sub) : '', ...kids);
  const diffBadge = (d) => el('span', { class: 'diff ' + d.toLowerCase() }, d);
  const masteryBadge = (id) => {
    const s = DQ.mastery(id);
    return s === 'mastered' ? el('span', { class: 'badge mastered' }, '★ Mastered') : s === 'studied' ? el('span', { class: 'badge studied' }, '✓ Studied') : null;
  };
  const ring = (frac, label, size = 54) => {
    const r = (size - 8) / 2, c = 2 * Math.PI * r, h = size / 2;
    return svg('svg', { class: 'ring', width: size, height: size, viewBox: `0 0 ${size} ${size}`, 'aria-hidden': 'true' },
      svg('circle', { class: 'track', cx: h, cy: h, r }),
      svg('circle', { class: 'fill', cx: h, cy: h, r, 'stroke-dasharray': c, 'stroke-dashoffset': c * (1 - Math.max(0, Math.min(1, frac))), transform: `rotate(-90 ${h} ${h})` }),
      svg('text', { x: h, y: h + 4 }, label));
  };
  const card = (e, t, d) => el('div', { class: 'card' }, el('div', { class: 'card-e' }, e), el('h3', null, t), el('p', null, d));

  // On-page tabs with scroll-spy. Clicking scrolls without touching the hash router.
  function subnav(items) {
    const nav = el('nav', { class: 'subnav', 'aria-label': 'On this page' }, items.map(([id, label], k) => el('a', { href: '#' + id, 'data-id': id, class: k ? '' : 'on', onclick: (e) => { e.preventDefault(); document.getElementById(id).scrollIntoView({ behavior: 'smooth', block: 'start' }); } }, label)));
    requestAnimationFrame(() => {
      const obs = new IntersectionObserver((ents) => ents.forEach((en) => {
        if (en.isIntersecting) nav.querySelectorAll('a').forEach((a) => { const on = a.dataset.id === en.target.id; a.classList.toggle('on', on); if (on) a.scrollIntoView({ block: 'nearest', inline: 'nearest' }); });
      }), { rootMargin: '-25% 0px -65% 0px' });
      items.forEach(([id]) => { const t = document.getElementById(id); if (t) obs.observe(t); });
      DQ.cleanup.push(() => obs.disconnect());
    });
    return nav;
  }
  const typingIn = (t) => t && t.closest && t.closest('input, textarea, select, button, a, .viz');

  // ───────── HOME (dashboard)
  function home() {
    DQ.setCrumbs([['Home']]);
    const p = P(), cleared = DQ.cleared(), N = DQ.MISSIONS.length, nxt = DQ.nextMission(), r = DQ.rank(p.xp);
    const fresh = p.xp === 0 && cleared === 0;
    const mastered = DQ.WEAPONS.filter((w) => DQ.mastery(w.id) === 'mastered').length;
    const flags = p.flags || {}, boss = DQ.bossStats();

    const hero = fresh
      ? el('section', { class: 'hero' },
        el('div', null,
          el('div', { class: 'eyebrow' }, 'DSA, taught like a game'),
          el('h1', null, 'Stop memorizing solutions.', el('br'), el('span', { class: 'grad' }, 'Learn to recognize the fight.')),
          el('p', { class: 'lead' }, 'Most people get stuck on DSA because nobody taught them ', el('b', null, 'how to think'), ' about a new problem. Here every pattern is a weapon, and you learn the ', el('b', null, 'signals'), ' that tell you which one to grab.'),
          el('div', { class: 'hero-cta' },
            el('a', { class: 'btn big', href: '#/mission/two-sum' }, '▶  Start Mission 1: Two Sum'),
            el('a', { class: 'btn big ghost', href: '#/mindset' }, '🧠  Learn the Battle Plan first'))),
        el('div', { class: 'hero-r' }, el('div', { class: 'orbit' }, DQ.WEAPONS.map((w, i) => el('a', { class: 'orb', href: '#/weapon/' + w.id, title: w.name + ' — ' + w.real, 'aria-label': w.name, style: { '--i': i, '--n': DQ.WEAPONS.length, '--w': w.color } }, w.emoji)), el('div', { class: 'orb-core' }, '🧠'))))
      : el('header', { class: 'page-h' },
        el('div', { class: 'eyebrow' }, `${r.icon} ${r.name}`),
        el('h1', null, cleared === N ? 'Every mission cleared. 👑' : 'Welcome back.'),
        el('p', { class: 'lead' }, `You've cleared ${cleared} of ${N} missions and mastered ${mastered} of ${DQ.WEAPONS.length} weapons.${r.next ? ` ${r.next - p.xp} XP until ${r.nextName}.` : ''}`));

    const topic = nxt && DQ.topicOf(nxt.id);
    const cont = nxt
      ? el('a', { class: 'continue', href: '#/mission/' + nxt.id },
        el('div', { class: 'big-e' }, topic[0]),
        el('div', null, el('div', { class: 'eyebrow' }, `${fresh ? 'Start here' : 'Continue'} · ${topic[1]} · LC ${nxt.lc}`), el('h2', null, nxt.title), el('p', null, nxt.story)),
        el('span', { class: 'btn' }, fresh ? 'Start →' : 'Continue →'))
      : el('a', { class: 'continue', href: '#/trainer' }, el('div', { class: 'big-e' }, '⚡'), el('div', null, el('div', { class: 'eyebrow' }, 'All missions cleared'), el('h2', null, 'Keep your eye sharp'), el('p', null, 'Run the Signal Trainer, or paste a brand-new problem into the Decoder.')), el('span', { class: 'btn' }, 'Train →'));

    const stats = el('div', { class: 'stats' },
      el('div', { class: 'stat' }, ring(r.next ? (p.xp - r.floor) / (r.next - r.floor) : 1, r.icon), el('div', null, el('b', null, p.xp + ' XP'), el('small', null, r.next ? `${r.name} → ${r.nextName}` : r.name))),
      el('div', { class: 'stat' }, ring(cleared / N, `${Math.round((cleared / N) * 100)}%`), el('div', null, el('b', null, `${cleared}/${N}`), el('small', null, 'missions cleared'))),
      el('div', { class: 'stat' }, ring(mastered / DQ.WEAPONS.length, String(mastered)), el('div', null, el('b', null, `${mastered}/${DQ.WEAPONS.length}`), el('small', null, 'weapons mastered'))),
      el('div', { class: 'stat' }, ring(Math.min(1, p.trainer.best / 10), '🔥'), el('div', null, el('b', null, p.trainer.best), el('small', null, 'best trainer streak'))));

    const quests = [
      [flags.mindset, '🧠', 'Learn the Battle Plan', 'The 7-step routine for any problem · about 5 minutes', '#/mindset'],
      [cleared >= 1, '🎮', 'Clear your first mission', 'Two Sum teaches the 📡 Radar', '#/mission/two-sum'],
      [p.trainer.best >= 5, '⚡', 'Hit a 5-streak in the Signal Trainer', `Best so far: ${p.trainer.best}`, '#/trainer'],
      [mastered >= 5, '🗡️', 'Master 5 weapons', `${mastered}/5 · clearing a mission masters its weapon`, '#/missions'],
      [boss.beaten >= 1, '👹', 'Beat your first boss', 'An unlabeled problem, solved with your own code', '#/boss'],
      [boss.clean >= 5, '🥇', 'Beat 5 bosses with no hints', `${boss.clean}/5 · this is the real test`, '#/boss'],
      [cleared === N, '👑', 'Clear every mission', `${cleared}/${N} cleared`, '#/missions'],
    ];
    const questList = el('div', { class: 'quests' }, quests.map(([done, e, t, d, href]) => el('a', { class: 'quest' + (done ? ' done' : ''), href },
      el('span', { class: 'quest-check' }, '✓'), el('div', null, el('span', { class: 'quest-t' }, e + ' ' + t), el('small', null, d)), done ? '' : el('span', { class: 'go' }, 'Go →'))));

    const topics = el('div', { class: 'card' }, el('div', { class: 'topics' }, DQ.TOPICS.map(([e, t, ids]) => {
      const d = ids.filter((id) => p.missions[id]).length;
      return el('a', { class: 'topic-row', href: '#/missions', onclick: () => (DQ.pendingTopic = t) },
        el('span', null, e), el('div', null, el('div', null, t), el('span', { class: 'xpbar' }, el('span', { style: { width: (d / ids.length) * 100 + '%' } }))), el('small', null, `${d}/${ids.length}`));
    })));

    const masteryGrid = el('div', { class: 'mastery' }, DQ.WEAPONS.map((w) => {
      const s = DQ.mastery(w.id);
      return el('a', { class: 'mtile ' + s, href: '#/weapon/' + w.id, style: { '--w': w.color }, title: `${w.real} · ${s}` }, el('span', { class: 'big-e' }, w.emoji), w.name, el('span', { class: 'state' }, s === 'mastered' ? '★ mastered' : s === 'studied' ? 'studied' : 'not yet'));
    }));

    const flow = [['📜', 'Problem', 'Read it like a scout'], ['🔦', 'Signals', 'Spot the trigger words'], ['🗡️', 'Weapon', 'Pick the right tool'], ['🧱', 'Plan', 'Build steps in words'], ['💻', 'Code', 'Translate, line by line']];
    return el('div', null,
      hero,
      el('div', { style: { marginTop: fresh ? '8px' : '22px' } }, cont),
      fresh ? '' : stats,
      el('div', { class: 'grid2', style: { marginTop: '36px', alignItems: 'start' } },
        el('div', null, el('h2', null, '🗺️ Your path'), questList),
        el('div', null, el('h2', null, '📚 Topics'), topics)),
      section('🗡️ Your arsenal', 'Open a weapon to study it. Clear a mission that uses it to master it.',
        el('div', { class: 'legend', style: { marginBottom: '12px' } }, el('span', null, '★ mastered'), el('span', null, '· studied'), el('span', null, '· grey = not yet')), masteryGrid),
      fresh ? section('How every problem gets solved here', 'The same five moves, every time, until it becomes a reflex.',
        el('div', { class: 'flow' }, flow.map(([e, t, d], i) => [i ? el('div', { class: 'flow-arrow' }, '→') : '', el('div', { class: 'flow-step' }, el('div', { class: 'flow-e' }, e), el('b', null, t), el('span', null, d))]))) : '',
      fresh ? section('Why you got stuck before', null,
        el('div', { class: 'grid3' },
          card('😵', 'You saw solutions, not decisions', 'Reading an answer shows WHAT works, never WHY you\'d pick it. Missions make you choose at every step, and explain why each wrong choice is wrong.'),
          card('🎲', 'Every problem felt brand new', 'There are only ~20 weapons. Problems are just new maps. The Signal Trainer drills your eye to spot which weapon a problem needs.'),
          card('🧊', 'You froze at a blank page', 'The Battle Plan is a fixed routine for ANY problem: understand → by hand → brute force → find the waste → weapon.'))) : '');
  }

  // ───────── MINDSET
  const PLAN = [
    ['🔍', 'Understand the mission', 'Restate it in your own words. What goes IN? What comes OUT? What are the rules?', ['What exactly do I return: a value, an index, a count, a list?', 'What are the rules? (Contiguous? Sorted? Can I reuse items?)', 'What do the constraints say about n?'], 'A soldier who attacks the wrong target loses, even with perfect aim.'],
    ['✋', 'Solve a tiny example by hand', 'Take 4–6 elements and solve it yourself on paper, slowly. Then watch what your brain did.', ['What did I look at first?', 'What did I keep in my head while scanning?', 'When did I "know" the answer?'], 'Your hand-solution almost always secretly contains the algorithm.'],
    ['👊', 'Fists first (brute force)', 'Write the dumbest correct approach. Try everything. Know its cost.', ['How many candidates are there? (pairs n², subsets 2ⁿ)', 'Does that fit the constraint budget?'], 'A slow correct answer beats a fast wrong one, and it shows you the battlefield.'],
    ['🔎', 'Find the waste', 'Where does brute force repeat work, or throw away something it already knew?', ['Am I searching for the same thing again and again? → Radar', 'Am I re-scanning a window I already checked? → Scope', 'Am I re-solving the same sub-problem? → Save Points', 'Am I ignoring that the data is sorted? → Sniper / Pincer'], 'The waste names the weapon. This is THE most important step.'],
    ['🎯', 'Pick the weapon', 'Match the signals and the waste to a weapon. Check its requirements still hold.', ['Do the signal words match? (sorted, contiguous, all, ways, k-th, shortest)', 'Does the weapon\'s rule hold? (e.g. Scope needs a monotonic window rule)'], 'Knife up close, sniper at range. The situation picks the weapon, not your mood.'],
    ['🧱', 'Build the plan in plain words', 'Write 3–6 steps in English before any code. Walk your tiny example through it.', ['What state do I keep? (pointers, map, stack, dp table)', 'What happens at each step?', 'When do I stop, and what do I return?'], 'If you can\'t say it, you can\'t code it.'],
    ['💻', 'Code it, then try to break it', 'Translate each plan step into lines. Then attack it with edge cases.', ['Empty input / one element', 'All the same / duplicates', 'Negatives / zeros', 'Already sorted / reverse sorted', 'Biggest possible input'], 'Be your own enemy before the judge is.'],
  ];
  const UNSTUCK = [
    ['🔬', 'Shrink it', 'Solve for n = 1, 2, 3. Patterns appear in tiny cases.'],
    ['✏️', 'Draw it', 'Boxes for arrays, circles for nodes, arrows for pointers. Eyes beat imagination.'],
    ['🔃', 'What if it were sorted?', 'Sorting costs n log n and unlocks Sniper, Pincer and Knife.'],
    ['🧳', 'What would I need to know?', 'At position i, what info about the past would make this instant? Store exactly that.'],
    ['🏁', 'Think about the last step', 'How did I arrive at the final state? Last-step thinking → recurrence → DP.'],
    ['🔁', 'Reverse it', 'Walk from the right, or from the goal backward. Sometimes it\'s easier.'],
    ['🧩', 'Is it a known problem in disguise?', '"Meeting rooms" = intervals. "Course schedule" = cycle in a graph. Strip the story.'],
    ['🗃️', 'Add a data structure', 'Most speed-ups = brute force + the right container (map, set, heap, stack).'],
  ];

  function mindset() {
    DQ.setCrumbs([['Mindset']]);
    P().flags = Object.assign({}, P().flags, { mindset: true });
    DQ.save();
    return el('div', null,
      el('header', { class: 'page-h' }, el('div', { class: 'eyebrow' }, 'Chapter 0'), el('h1', null, '🧠 The Mindset'), el('p', { class: 'lead' }, 'Before weapons come tactics. This is the routine to run on EVERY problem, even one you\'ve never seen.')),
      subnav([['m-plan', '1 · Battle Plan'], ['m-constraints', '2 · Constraints'], ['m-chooser', '3 · Which weapon?'], ['m-ranges', '4 · Weapon ranges'], ['m-unstuck', '5 · Unstuck moves']]),

      secId('m-plan', '1 · The Battle Plan', 'Seven moves. Same order. Every single problem.',
        el('div', { class: 'plan' }, PLAN.map(([e, t, d, qs, quote], i) => el('div', { class: 'plan-step' },
          el('div', { class: 'plan-num' }, el('span', null, i + 1), el('div', { class: 'plan-e' }, e)),
          el('div', { class: 'plan-body' }, el('h3', null, t), el('p', null, d),
            el('ul', { class: 'asks' }, qs.map((q) => el('li', null, q))),
            el('div', { class: 'quote' }, '💬 ' + quote)))))),

      secId('m-constraints', '2 · Read the constraints like a scout', 'The input size tells you how fast your solution must be, and that narrows the weapons. A computer does about 10⁸ simple steps per second.',
        el('div', { class: 'budget' }, DQ.BUDGET.map((b) => el('div', { class: 'budget-row' },
          el('div', { class: 'budget-n' }, b.n), el('div', { class: 'budget-arrow' }, '⟶'),
          el('div', { class: 'budget-big' }, b.big),
          el('div', { class: 'budget-w' }, b.ok.map((id) => wchip(id))),
          el('div', { class: 'budget-note' }, b.note)))),
        complexityLab()),

      secId('m-chooser', '3 · Which weapon? (interactive)', 'Answer questions about your problem and the chooser walks you to a weapon. Use it on every new problem until you no longer need it.', chooser()),

      secId('m-ranges', '4 · Knife vs Sniper: weapons have ranges', 'Each weapon fits a certain situation. The wrong one doesn\'t just make you slow, it can make you WRONG.',
        el('div', { class: 'vs-grid' },
          vsCard('knife', 'sniper', 'Knife (greedy) works when the best move NOW is always safe. Sniper (binary search) works when answers form a sorted yes/no line. Koko\'s speed has no "best local move", but it IS a yes/no line → sniper.'),
          vsCard('scope', 'ammo', 'Scope (window) needs "bigger window = bigger sum". With negative numbers that breaks, so use Mile Markers (prefix sums) + Radar.'),
          vsCard('knife', 'savepoint', 'House Robber: greedy grabs the biggest house, which blocks its neighbors. When a choice now can hurt you later, switch to Save Points (DP).'),
          vsCard('explorer', 'savepoint', '"List ALL ways" → Explorer (you must visit each one). "COUNT the ways / best way" → Save Points (never list them).'),
          vsCard('ripple', 'explorer', '"Shortest / fewest steps" → Ripple (BFS reaches near things first). "Any path / all regions / every combination" → Explorer (DFS).'),
          vsCard('radar', 'pincer', 'Unsorted + need original indices → Radar. Sorted + O(1) memory → Pincer.'),
          vsCard('ripple', 'gps', 'Every step costs the same → Ripple: the first arrival is the shortest. Steps cost different amounts → GPS (Dijkstra), because more hops can be cheaper.'),
          vsCard('explorer', 'alliance', 'A fixed graph where you count regions once → Explorer flood fill. Edges arriving one by one with "are x and y connected?" → Alliance (Union-Find).'),
          vsCard('radar', 'wordtree', 'Exact whole-word lookups → Radar (hash set). Prefixes, autocomplete or "." jokers → Word Tree (trie).'),
          vsCard('knife', 'timeline', 'Intervals ARE greedy, but sorting comes first: by start to merge, by END to keep the most. That interval playbook is the Timeline.'))),

      secId('m-unstuck', '5 · When you\'re stuck: 8 unstuck moves', null,
        el('div', { class: 'grid4' }, UNSTUCK.map(([e, t, d]) => card(e, t, d)))));
  }
  const vsCard = (a, b, text) => el('div', { class: 'vs' }, el('div', { class: 'vs-top' }, wchip(a), el('span', { class: 'vs-x' }, 'vs'), wchip(b)), el('p', null, text));

  function complexityLab() {
    const out = el('div', { class: 'lab-bars' });
    const label = el('b');
    const fns = [['O(1)', () => 1], ['O(log n)', (n) => Math.log2(n)], ['O(n)', (n) => n], ['O(n log n)', (n) => n * Math.log2(n)], ['O(n²)', (n) => n * n], ['O(2ⁿ)', (n) => 2 ** n], ['O(n!)', (n) => { let r = 1; for (let i = 2; i <= n && r < 1e300; i++) r *= i; return r; }]];
    const fmt = (x) => (x < 1e4 ? Math.round(x).toLocaleString() : x < 1e300 ? '10^' + Math.log10(x).toFixed(1) : '∞');
    const draw = (e) => {
      const n = Math.round(10 ** e);
      label.textContent = 'n = ' + n.toLocaleString();
      out.replaceChildren(...fns.map(([name, f]) => {
        const ops = Math.max(1, f(n)), lg = Math.log10(ops), ok = ops <= 1e8, meh = ops <= 1e9;
        const sec = ops / 1e8;
        const time = sec < 1e-3 ? 'instant' : sec < 1 ? (sec * 1000).toFixed(0) + ' ms' : sec < 3600 ? sec.toFixed(1) + ' s' : sec < 3.15e7 * 1e3 ? (sec / 3.15e7).toFixed(1) + ' years' : 'heat death of the universe';
        return el('div', { class: 'lab-row' }, el('span', { class: 'lab-name' }, name),
          el('div', { class: 'lab-track' }, el('div', { class: 'lab-fill ' + (ok ? 'ok' : meh ? 'meh' : 'bad'), style: { width: Math.min(100, (lg / 12) * 100) + '%' } })),
          el('span', { class: 'lab-ops' }, fmt(ops) + ' ops'), el('span', { class: 'lab-time ' + (ok ? 'ok' : meh ? 'meh' : 'bad') }, (ok ? '✅ ' : meh ? '⚠️ ' : '❌ ') + time));
      }));
    };
    const slider = el('input', { type: 'range', min: 1, max: 9, step: 0.1, value: 5, oninput: (e) => draw(+e.target.value) });
    draw(5);
    return el('div', { class: 'lab card' }, el('div', { class: 'lab-h' }, el('span', null, '⏱️ Complexity lab: drag n and watch what survives the 1-second limit'), label), slider, out);
  }

  function chooser() {
    const box = el('div', { class: 'chooser card' });
    const trail = [];
    const draw = (node) => {
      const crumbs = el('div', { class: 'crumbs' }, trail.map(([q, a]) => el('div', { class: 'crumb' }, el('span', null, q), el('b', { class: a ? 'yes' : 'no' }, a ? 'YES' : 'NO'))));
      if (node.w) {
        const w = DQ.W[node.w];
        box.replaceChildren(crumbs, el('div', { class: 'chooser-result', style: { '--w': w.color } },
          el('div', { class: 'big-e' }, w.emoji),
          el('div', null, el('div', { class: 'eyebrow' }, 'Grab this weapon'), el('h3', null, `${w.name} · ${w.real}`), el('p', null, w.tagline),
            node.alt ? el('p', { class: 'muted' }, 'Also works: ', wchip(node.alt)) : '', node.note ? el('p', { class: 'muted' }, node.note) : '',
            el('div', { class: 'row-gap' }, el('a', { class: 'btn', href: '#/weapon/' + w.id }, 'Open weapon →'), el('button', { class: 'btn ghost', onclick: () => { trail.length = 0; draw(DQ.CHOOSER); } }, '↺ New problem')))));
        return;
      }
      box.replaceChildren(crumbs, el('div', { class: 'chooser-q' }, el('div', { class: 'eyebrow' }, `Question ${trail.length + 1}`), el('h3', null, node.q),
        el('div', { class: 'row-gap' },
          el('button', { class: 'btn yes', onclick: () => { trail.push([node.q, true]); draw(node.yes); } }, '👍 Yes'),
          el('button', { class: 'btn no', onclick: () => { trail.push([node.q, false]); draw(node.no); } }, '👎 No'),
          trail.length ? el('button', { class: 'btn ghost', onclick: () => { trail.length = 0; draw(DQ.CHOOSER); } }, '↺ Restart') : '')));
    };
    draw(DQ.CHOOSER);
    return box;
  }

  // ───────── ARSENAL
  function arsenal() {
    DQ.setCrumbs([['Arsenal']]);
    let q = '', cls = 'all';
    const list = el('div');
    const match = (w) => (cls === 'all' || w.cls === cls) && (!q || [w.name, w.real, w.tagline, ...w.signals].join(' ').toLowerCase().includes(q));
    const draw = () => {
      const groups = DQ.CLASSES.map(([c, t, sub]) => [t, sub, DQ.WEAPONS.filter((w) => w.cls === c && match(w))]).filter((g) => g[2].length);
      list.replaceChildren(...(groups.length
        ? groups.map(([t, sub, ws]) => el('section', null, el('div', { class: 'wclass' }, el('h2', null, t), el('span', null, sub)), el('div', { class: 'grid3' }, ws.map(weaponCard))))
        : [el('div', { class: 'empty', style: { marginTop: '24px' } }, el('div', { class: 'big-e' }, '🔍'), `No weapon matches "${q}". Try a signal word like "sorted", "prefix" or "shortest".`)]));
    };
    const search = el('input', { class: 'input search', type: 'search', placeholder: 'Filter by name or signal: "sorted", "prefix"…', 'aria-label': 'Filter weapons', oninput: (e) => { q = e.target.value.trim().toLowerCase(); draw(); } });
    const chips = el('div', { class: 'chips', role: 'group', 'aria-label': 'Weapon class' }, [['all', 'All'], ...DQ.CLASSES.map((c) => [c[0], c[1]])].map(([c, t]) => el('button', { class: 'chipbtn' + (c === cls ? ' on' : ''), 'aria-pressed': c === cls, onclick: (e) => {
      cls = c;
      chips.querySelectorAll('.chipbtn').forEach((b) => { const on = b === e.currentTarget; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      draw();
    } }, t)));
    const mastered = DQ.WEAPONS.filter((w) => DQ.mastery(w.id) === 'mastered').length, studied = DQ.WEAPONS.filter((w) => DQ.mastery(w.id) !== 'new').length;
    draw();
    return el('div', null,
      el('header', { class: 'page-h' }, el('div', { class: 'eyebrow' }, 'The Arsenal'), el('h1', null, '🗡️ Know your weapons'),
        el('p', { class: 'lead' }, 'Every DSA pattern is a weapon with a range, a cost and its own signal words. Learn the signals and you\'ll know what to grab.'),
        el('div', { class: 'row-gap' }, el('span', { class: 'badge mastered' }, `★ ${mastered} mastered`), el('span', { class: 'badge studied' }, `✓ ${studied} studied`), el('span', { class: 'badge' }, `${DQ.WEAPONS.length} weapons`))),
      el('div', { class: 'toolbar' }, search, chips),
      list,
      el('div', { class: 'center', style: { marginTop: '48px' } }, el('button', { class: 'btn ghost sm', onclick: () => { if (confirm('Reset all XP and progress?')) { DQ.resetProgress(); route(); } } }, 'Reset my progress')));
  }
  const weaponCard = (w) => el('a', { class: 'wcard', href: '#/weapon/' + w.id, style: { '--w': w.color } },
    el('div', { class: 'wcard-top' }, el('div', { class: 'wcard-e' }, w.emoji), masteryBadge(w.id)),
    el('h3', null, w.name), el('div', { class: 'wcard-real' }, w.real), el('p', null, w.tagline),
    el('div', { class: 'upgrade' }, el('span', { class: 'from' }, w.cost.before), '→', el('span', { class: 'to' }, w.cost.after)));

  // ───────── WEAPON
  function weapon(id) {
    const w = DQ.W[id];
    if (!w) return notFound();
    DQ.setCrumbs([['Arsenal', '#/arsenal'], [w.name]]);
    if (!P().weapons[id]) { P().weapons[id] = true; DQ.save(); DQ.addXP(5); }
    const missions = DQ.MISSIONS.filter((m) => m.w === id || m.steps.some((s) => s.type === 'weapon' && s.choices.some(([c, ok]) => c === id && ok)));
    const drills = DQ.DRILLS.filter((d) => d[0] === id).slice(0, 3);
    return el('div', { style: { '--w': w.color } },
      el('header', { class: 'weapon-h' },
        el('div', { class: 'weapon-e', 'aria-hidden': 'true' }, w.emoji),
        el('div', null, el('div', { class: 'eyebrow' }, DQ.CLASSES.find((c) => c[0] === w.cls)[1]), el('h1', null, w.name, el('span', { class: 'real' }, w.real)), el('p', { class: 'lead' }, w.tagline),
          el('div', { class: 'row-gap' }, el('span', { class: 'pill' }, '⏱ ', el('s', null, w.cost.before), ' → ', el('b', null, w.cost.after)), el('span', { class: 'pill' }, '💾 space ', el('b', null, w.space)), masteryBadge(id)))),
      subnav([['w-overview', 'Overview'], ['w-signals', 'Signals'], ['w-think', 'How it thinks'], ['w-watch', 'Watch it'], ['w-template', 'Template'], ['w-practice', 'Practice']]),

      el('section', { class: 'sec', id: 'w-overview' }, el('div', { class: 'grid2', style: { marginBottom: 0 } },
        el('div', { class: 'card analogy' }, el('h3', null, '🎮 The game analogy'), el('p', null, w.analogy)),
        el('div', { class: 'card kid' }, el('h3', null, '🧸 Explain it like I\'m 8'), el('p', null, w.kid)))),

      el('section', { class: 'sec', id: 'w-signals' },
        el('div', { class: 'grid2' },
          el('div', { class: 'card signals' }, el('h3', null, '🔦 Grab it when you see…'), el('ul', null, w.signals.map((s) => el('li', null, s)))),
          el('div', { class: 'card traps' }, el('h3', null, '🚫 Don\'t grab it when…'), el('ul', null, w.notWhen.map((s) => el('li', null, s))))),
        drills.length ? el('div', null, el('div', { class: 'mini-h', style: { marginTop: '8px' } }, 'Real problems that call for it (the highlighted words give it away)'),
          el('div', { class: 'drill-list' }, drills.map(([, text, sig]) => el('div', { class: 'drill-mini', html: highlight(text, sig) })))) : ''),

      secId('w-think', '🧠 How it thinks', null, el('div', { class: 'think-steps' }, w.think.map((t, i) => el('div', { class: 'think-step' }, el('span', null, i + 1), el('p', null, t))))),
      secId('w-watch', '▶️ Watch it fight', 'Step through it, pause, rewind. Change the input and run it on your own data.', DQ.mountViz(w.viz)),
      secId('w-template', '💻 The template', 'Learn the shape, not the exact problem. Most problems that use this weapon are small edits of this code.', DQ.codeBlock(w.template)),

      secId('w-practice', '🎮 Practice with it', null,
        el('div', { class: 'grid2', style: { alignItems: 'start' } },
          el('div', null, el('div', { class: 'mini-h' }, 'Guided missions'),
            missions.length ? el('div', { class: 'practice-list' }, missions.map((m) => el('a', { class: 'practice-row', href: '#/mission/' + m.id },
              el('span', null, (P().missions[m.id] ? '✅ ' : '🎮 ') + m.title), el('span', { class: 'row-gap' }, diffBadge(m.diff), el('span', { class: 'lc' }, 'LC ' + m.lc)))))
              : el('p', { class: 'muted' }, 'No guided mission for this weapon yet.')),
          el('div', null, el('div', { class: 'mini-h' }, 'Solo practice on LeetCode'),
            el('div', { class: 'practice-list' }, w.practice.map(([t, lc, slug]) => el('a', { class: 'practice-row', href: `https://leetcode.com/problems/${slug}/`, target: '_blank', rel: 'noopener' },
              el('span', null, t), el('span', { class: 'lc' }, `LC ${lc} ↗`))))))),
      weaponNav(id));
  }
  function weaponNav(id) {
    const i = DQ.WEAPONS.findIndex((w) => w.id === id), prev = DQ.WEAPONS[i - 1], next = DQ.WEAPONS[i + 1];
    return el('div', { class: 'pager' }, prev ? el('a', { class: 'btn ghost', href: '#/weapon/' + prev.id }, '← ' + prev.emoji + ' ' + prev.name) : el('span'), el('a', { class: 'btn ghost', href: '#/arsenal' }, 'All weapons'), next ? el('a', { class: 'btn ghost', href: '#/weapon/' + next.id }, next.emoji + ' ' + next.name + ' →') : el('span'));
  }
  function highlight(text, phrases, color) {
    let h = esc(text);
    phrases.forEach((p) => { const e = esc(p).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); h = h.replace(new RegExp(e, 'i'), (m) => `<mark${color ? ` style="--w:${color}"` : ''}>${m}</mark>`); });
    return h;
  }

  // ───────── MISSIONS LIST
  function missions() {
    DQ.setCrumbs([['Missions']]);
    const done = P().missions, nxt = DQ.nextMission();
    let status = 'all', diff = 'all';
    const slug = (t) => 'topic-' + t.toLowerCase().replace(/[^a-z]+/g, '-');
    const mcard = (m) => {
      const ok = done[m.id], isNext = nxt && nxt.id === m.id;
      return el('a', { class: 'mcard' + (ok ? ' done' : '') + (isNext ? ' next' : ''), href: '#/mission/' + m.id, style: ok ? { '--w': DQ.W[m.w].color } : null },
        el('div', { class: 'mcard-top' }, el('span', { class: 'mnum' }, '#' + (DQ.MISSIONS.indexOf(m) + 1)), diffBadge(m.diff), isNext ? el('span', { class: 'badge next' }, '▶ Up next') : '', el('span', { class: 'grow' }), el('span', { class: 'lc' }, 'LC ' + m.lc)),
        el('h3', null, m.title),
        el('p', null, m.story),
        el('div', { class: 'mcard-foot' }, ok ? [wchip(m.w, { plain: true }), el('span', { class: 'done-tag' }, '✓ Cleared')] : el('span', { class: 'mystery' }, '❓ Weapon hidden')));
    };
    const body = el('div');
    const draw = () => {
      const keep = (m) => (status === 'all' || (status === 'todo') === !done[m.id]) && (diff === 'all' || m.diff === diff);
      const sections = DQ.TOPICS.map(([e, t, ids]) => [e, t, ids, ids.map((id) => DQ.M[id]).filter(keep)]).filter((s) => s[3].length);
      body.replaceChildren(...(sections.length ? sections.map(([e, t, ids, ms]) => {
        const d = ids.filter((id) => done[id]).length;
        return el('section', { class: 'topic', id: slug(t) },
          el('div', { class: 'topic-h' }, el('h2', null, e + ' ' + t), el('span', { class: 'xpbar' }, el('span', { style: { width: (d / ids.length) * 100 + '%' } })), el('span', { class: 'topic-count' }, `${d}/${ids.length}`)),
          el('div', { class: 'mission-grid' }, ms.map(mcard)));
      }) : [el('div', { class: 'empty', style: { marginTop: '24px' } }, el('div', { class: 'big-e' }, status === 'todo' ? '👑' : '🎯'), status === 'todo' ? 'Nothing left to do here. Everything matching these filters is cleared!' : 'No missions match these filters yet.')]));
    };
    const seg = (opts, get, set, label) => {
      const box = el('div', { class: 'seg', role: 'group', 'aria-label': label }, opts.map(([v, t]) => el('button', { class: v === get() ? 'on' : '', 'aria-pressed': v === get(), onclick: (e) => {
        set(v); box.querySelectorAll('button').forEach((b) => { const on = b === e.currentTarget; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); draw();
      } }, t)));
      return box;
    };
    const cleared = DQ.cleared(), total = DQ.MISSIONS.length;
    draw();
    const page = el('div', null,
      el('header', { class: 'page-h' }, el('div', { class: 'eyebrow' }, 'Campaign'), el('h1', null, '🎮 Missions'),
        el('p', { class: 'lead' }, 'Each mission is a real LeetCode problem, solved step by step with the Battle Plan. The weapon stays hidden until you figure it out. That\'s the point.'),
        el('div', { class: 'row-gap' }, el('span', { class: 'xpbar', style: { width: '200px' } }, el('span', { style: { width: (cleared / total) * 100 + '%' } })), el('span', { class: 'muted small' }, `${cleared} / ${total} cleared`),
          nxt ? el('a', { class: 'btn sm', href: '#/mission/' + nxt.id }, '▶ Continue: ' + nxt.title) : '')),
      el('div', { class: 'toolbar' },
        seg([['all', 'All'], ['todo', 'To do'], ['done', 'Cleared']], () => status, (v) => (status = v), 'Status'),
        seg([['all', 'Any level'], ['Easy', 'Easy'], ['Medium', 'Medium'], ['Hard', 'Hard']], () => diff, (v) => (diff = v), 'Difficulty')),
      el('div', { class: 'chips', style: { marginTop: '10px' } }, DQ.TOPICS.map(([e, t, ids]) => el('button', { class: 'chipbtn', onclick: () => { const s = document.getElementById(slug(t)); if (s) s.scrollIntoView({ behavior: 'smooth' }); } },
        `${e} ${t} · ${ids.filter((id) => done[id]).length}/${ids.length}`))),
      body);
    if (DQ.pendingTopic) { const t = DQ.pendingTopic; DQ.pendingTopic = null; requestAnimationFrame(() => { const s = document.getElementById(slug(t)); if (s) s.scrollIntoView(); }); }
    return page;
  }

  // ───────── MISSION
  function mission(id) {
    const m = DQ.M[id];
    if (!m) return notFound();
    const topic = DQ.topicOf(m.id);
    DQ.setCrumbs([['Missions', '#/missions'], [topic[0] + ' ' + topic[1], '#/missions'], [m.title]]);
    const idx = DQ.MISSIONS.indexOf(m), n = m.steps.length;
    const phases = [...new Set(m.steps.map((s) => s.phase))];
    let revealed = !!P().missions[m.id];
    const headWeapon = el('span');
    const setHeadWeapon = () => headWeapon.replaceChildren(revealed ? wchip(m.w) : el('span', { class: 'mystery' }, '❓ Weapon hidden'));
    setHeadWeapon();

    // progress: desktop card (aside) + mobile sticky bar
    const phaseList = el('ul', { class: 'phase-list' }, phases.map((p) => el('li', { 'data-p': p }, el('span', { class: 'ph-dot' }, DQ.PHASES[p][0]), DQ.PHASES[p][1])));
    const stepCount = el('b'), fill = el('span'), mFill = el('span'), mLabel = el('span');
    const setProgress = (i, phase) => {
      const finished = i >= n, pct = (Math.min(i, n) / n) * 100 + '%';
      stepCount.textContent = finished ? 'Complete ✓' : `Step ${i + 1} of ${n}`;
      fill.style.width = mFill.style.width = finished ? '100%' : pct;
      mLabel.textContent = finished ? '🏆 Mission cleared' : `${DQ.PHASES[phase][0]} ${DQ.PHASES[phase][1]} · ${i + 1}/${n}`;
      const ci = finished ? phases.length : phases.indexOf(phase);
      phaseList.querySelectorAll('li').forEach((li, k) => {
        li.className = k < ci ? 'past' : k === ci ? 'now' : '';
        li.querySelector('.ph-dot').textContent = k < ci ? '✓' : DQ.PHASES[phases[k]][0];
      });
    };
    const flow = el('div', { class: 'steps', 'aria-live': 'polite' });
    let xpEarned = 0, active = null;
    const gain = (x, anchor) => { xpEarned += x; DQ.addXP(x, anchor); };
    const activate = (node) => {
      if (active) { active.classList.remove('active'); active.classList.add('done'); }
      active = node;
      if (node) node.classList.add('active');
    };

    function next(i) {
      if (i >= n) return finish();
      const s = m.steps[i];
      setProgress(i, s.phase);
      const node = renderStep(s, i, () => next(i + 1));
      flow.append(node);
      activate(node);
      if (i) setTimeout(() => node.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
    }

    function stepShell(s, i, ...body) {
      const [e, name] = DQ.PHASES[s.phase];
      return el('article', { class: 'step', 'aria-label': `Step ${i + 1}: ${name}` }, el('div', { class: 'step-h' }, el('span', { class: 'step-phase' }, e + ' ' + name), el('span', { class: 'step-n' }, `${i + 1} / ${n}`)), el('div', { class: 'step-q', html: s.q }), ...body);
    }
    // One-shot button: keyboard + click can never fire it twice.
    const once = (label, fn, cls = 'btn') => { let used = false; const b = el('button', { class: cls, onclick: () => { if (used) return; used = true; b.remove(); fn(); } }, label); return b; };
    const contBtn = (onNext) => once('Continue →', onNext);
    const hint = (...k) => DQ.kbd(...k);

    function renderStep(s, i, onNext) {
      const foot = el('div', { class: 'step-foot' });
      if (s.type === 'mcq' || s.type === 'weapon') {
        let tries = 0, solved = false;
        const opts = el('div', { class: 'choices' + (s.type === 'weapon' ? ' wchoices' : ''), role: 'group' });
        const fb = el('div', { class: 'fb', role: 'status' });
        const isMulti = s.choices.filter((c) => c[1]).length > 1;
        const order = s.type === 'weapon' ? shuffle(s.choices) : s.choices;
        order.forEach(([label, ok, why]) => {
          const content = s.type === 'weapon' ? [el('span', { class: 'big-e' }, DQ.W[label].emoji), el('span', null, el('b', null, DQ.W[label].name), el('small', null, DQ.W[label].real))] : [el('span', { html: label })];
          const b = el('button', { class: 'choice', style: s.type === 'weapon' ? { '--w': DQ.W[label].color } : null, onclick: () => {
            if (solved || b.classList.contains('wrong')) return;
            tries++;
            b.classList.add(ok ? 'right' : 'wrong');
            fb.className = 'fb show ' + (ok ? 'good' : 'bad');
            fb.innerHTML = (ok ? '✅ ' : '❌ ') + why + (ok ? '' : ' <span class="muted small">Try another one.</span>');
            if (ok) {
              solved = true;
              opts.querySelectorAll('.choice').forEach((c) => (c.disabled = true));
              gain(tries === 1 ? 10 : 3, b);
              if (s.type === 'weapon') { revealed = true; setHeadWeapon(); }
              if (s.insight) fb.append(el('div', { class: 'insight', html: '💡 ' + s.insight }));
              if (isMulti) fb.append(el('div', { class: 'muted small', style: { marginTop: '6px' } }, 'More than one answer works here. Real problems often have several valid weapons.'));
              foot.append(contBtn(onNext), hint('↵', 'to continue'));
            }
          } }, ...content);
          opts.append(b);
        });
        foot.append(hint('1', '–', String(s.choices.length), 'to answer'));
        const clearHint = () => { if (foot.firstChild && foot.firstChild.classList.contains('kbd-hint')) foot.firstChild.remove(); };
        opts.addEventListener('click', clearHint, { once: true });
        return stepShell(s, i, opts, fb, foot);
      }
      if (s.type === 'think') {
        const ta = el('textarea', { class: 'scratch', rows: 3, placeholder: 'Scribble your thinking here (optional, but saying it out loud is half the trick)…', 'aria-label': 'Your thinking' });
        const ans = el('div', { class: 'fb', role: 'status' });
        foot.append(once('🤔 I\'ve thought about it, reveal', () => { foot.replaceChildren(); ans.className = 'fb show reveal'; ans.innerHTML = '🧠 ' + s.a; gain(5, ans); foot.append(contBtn(onNext), hint('↵', 'to continue')); }), hint('↵', 'to reveal'));
        return stepShell(s, i, ta, ans, foot);
      }
      if (s.type === 'order') {
        const built = el('ol', { class: 'built', 'aria-label': 'Your plan' });
        const pool = el('div', { class: 'pool' });
        const fb = el('div', { class: 'fb', role: 'status' });
        let at = 0, mistakes = 0;
        shuffle(s.items.map((t, k) => [t, k])).forEach(([t, k]) => {
          const b = el('button', { class: 'pool-item', onclick: () => {
            if (k === at) {
              at++; b.remove(); built.append(el('li', null, t));
              fb.className = 'fb';
              if (at === s.items.length) {
                gain(mistakes ? 4 : 12, built);
                fb.className = 'fb show good'; fb.innerHTML = (mistakes ? '✅ Plan complete.' : '✅ Perfect order on the first try!') + (s.insight ? `<div class="insight">💡 ${s.insight}</div>` : '');
                pool.closest('.order-wrap').querySelector('.mini-h').textContent = 'All pieces placed';
                foot.replaceChildren(contBtn(onNext), hint('↵', 'to continue'));
              }
            } else {
              mistakes++;
              b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
              fb.className = 'fb show bad'; fb.textContent = '🤔 Not yet. What has to happen before that?';
            }
          } }, t);
          pool.append(b);
        });
        foot.append(hint('1', '–', String(s.items.length), 'to pick the next piece'));
        return stepShell(s, i, el('div', { class: 'order-wrap' }, el('div', null, el('div', { class: 'mini-h' }, 'Pieces (tap them in order)'), pool), el('div', null, el('div', { class: 'mini-h' }, 'Your plan'), built)), fb, foot);
      }
      if (s.type === 'viz') {
        foot.append(once('I see it, continue →', () => { gain(5, foot); onNext(); }), hint('↵', 'to continue'));
        return stepShell(s, i, DQ.mountViz(s.viz, s.input), foot);
      }
      if (s.type === 'code') {
        const spec = DQ.TESTS[m.id];
        let paid = !!(P().coded || {})[m.id];
        const solution = el('details', { class: 'solution' }, el('summary', null, 'Show the solution'), DQ.codeBlock(s.code));
        const bench = DQ.workbench({ id: 'mission-' + m.id, starter: DQ.missionStarter(s.code, spec), spec, refJs: s.code.javascript, onPass: () => {
          if (!paid && !solution.open) { paid = true; P().coded = Object.assign({}, P().coded, { [m.id]: true }); DQ.save(); gain(30, bench); }
        } });
        foot.append(contBtn(onNext));
        return stepShell({ ...s, q: 'Your turn. Turn the plan into code and run it. Solving it before opening the solution earns 30 XP.' }, i, bench, solution, foot);
      }
    }

    function finish() {
      setProgress(n);
      const first = !P().missions[m.id];
      if (first) { P().missions[m.id] = true; DQ.save(); gain(50, flow.lastChild); }
      revealed = true; setHeadWeapon();
      const w = DQ.W[m.w];
      if (first) DQ.toast({ icon: '🏆', title: 'Mission cleared!', body: `${w.emoji} ${w.name} is now mastered. +${xpEarned} XP`, kind: 'good' });
      DQ.updateXP();
      const nxt = DQ.MISSIONS.slice(idx + 1).find((x) => !P().missions[x.id]) || DQ.MISSIONS[idx + 1];
      const node = el('article', { class: 'step finale', style: { '--w': w.color } },
        el('div', { class: 'finale-top' }, el('div', { class: 'big-e' }, '🏆'), el('div', null, el('h2', null, 'Mission cleared!'), el('p', { class: 'muted', style: { margin: 0 } }, first ? `+${xpEarned} XP earned this run.` : 'Replayed. Repetition builds instinct.'))),
        el('div', { class: 'takeaway' }, el('div', { class: 'mini-h' }, 'The one-line lesson'), el('p', { html: m.takeaway }), wchip(m.w, { real: true })),
        el('div', { class: 'mini-h' }, '🔁 Same weapon (or a cousin), new map. Try these next'),
        el('div', { class: 'transfer' }, m.transfer.map(([t, lc, slug, wid]) => el('div', { class: 'transfer-row' }, wchip(wid), lcLink(lc, slug, t)))),
        el('div', { class: 'row-gap' }, nxt ? el('a', { class: 'btn', href: '#/mission/' + nxt.id }, 'Next mission: ' + nxt.title + ' →') : el('a', { class: 'btn', href: '#/trainer' }, 'All cleared! Go to the Signal Trainer ⚡'),
          el('a', { class: 'btn ghost', href: '#/weapon/' + m.w }, 'Study the weapon'), lcLink(m.lc, m.slug, 'Submit on LeetCode')));
      flow.append(node);
      activate(null);
      node.classList.add('active');
      setTimeout(() => node.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
    }

    // keyboard: 1–9 answer / pick, Enter continues
    DQ.pageKeys = (e) => {
      if (!active || typingIn(e.target)) return;
      if (/^[1-9]$/.test(e.key)) {
        let list = [...active.querySelectorAll('.choice')];
        if (!list.length) list = [...active.querySelectorAll('.pool-item')];
        const b = list[+e.key - 1];
        if (b && !b.disabled) { b.click(); e.preventDefault(); }
      } else if (e.key === 'Enter') {
        const b = active.querySelector(':scope > .step-foot .btn');
        if (b) { b.click(); e.preventDefault(); }
      }
    };

    const page = el('div', { class: 'mission' },
      el('div', { class: 'm-mobile-bar' }, mLabel, el('span', { class: 'xpbar' }, mFill)),
      el('div', { class: 'mission-layout' },
        el('aside', { class: 'm-aside', 'aria-label': 'Problem' },
          el('a', { class: 'muted small', href: '#/missions' }, '← All missions'),
          el('h1', null, m.title),
          el('div', { class: 'm-meta' }, diffBadge(m.diff), lcLink(m.lc, m.slug, 'Open'), headWeapon),
          el('div', { class: 'm-card' }, el('p', { class: 'm-story' }, '🎬 ', m.story), el('div', { class: 'mini-h' }, '📜 The problem'), el('p', { html: m.statement }), el('pre', { class: 'example' }, m.example)),
          el('div', { class: 'm-card m-progress' }, el('div', { class: 'm-progress-top' }, el('span', null, 'Battle Plan'), stepCount), el('span', { class: 'xpbar' }, fill), phaseList)),
        flow));
    next(0);
    return page;
  }

  // ───────── TRAINER
  function trainer() {
    DQ.setCrumbs([['Signal Trainer']]);
    let streak = 0, recent = [], cur, answered;
    const stage = el('div');
    const hud = el('div', { class: 'hud' });
    const drawHud = () => hud.replaceChildren(
      el('div', { class: 'hud-item' }, el('span', null, 'Streak'), el('b', null, '🔥 ' + streak)),
      el('div', { class: 'hud-item' }, el('span', null, 'Best'), el('b', null, '🏅 ' + P().trainer.best)),
      el('div', { class: 'hud-item' }, el('span', null, 'Accuracy'), el('b', null, P().trainer.total ? Math.round((P().trainer.correct / P().trainer.total) * 100) + '%' : '—')),
      el('div', { class: 'streak-dots', title: 'Aim for 10 in a row', 'aria-label': `Streak ${streak} of 10` }, Array.from({ length: 10 }, (_, k) => el('i', { class: k < streak ? 'on' : '' }))));
    let nextBtn = null;
    function deal() {
      answered = false;
      const pool = DQ.DRILLS.filter((d) => !recent.includes(d));
      cur = pool[Math.floor(Math.random() * pool.length)];
      recent.push(cur); if (recent.length > 12) recent.shift();
      const [wid, text, sig, why, alts = []] = cur;
      const others = shuffle(DQ.WEAPONS.filter((w) => w.id !== wid && !alts.includes(w.id))).slice(0, 3).map((w) => w.id);
      const opts = shuffle([wid, ...others]);
      const textBox = el('div', { class: 'drill-text', html: esc(text) });
      const fb = el('div', { class: 'fb', role: 'status' });
      nextBtn = el('button', { class: 'btn', style: { display: 'none' }, onclick: deal }, 'Next problem →');
      const keyHint = DQ.kbd('1', '–', '4', 'to answer');
      const grid = el('div', { class: 'choices wchoices four' }, opts.map((oid) => {
        const w = DQ.W[oid];
        const b = el('button', { class: 'choice', style: { '--w': w.color }, 'data-w': oid, onclick: () => {
          if (answered) return;
          answered = true;
          const ok = oid === wid;
          P().trainer.total++;
          if (ok) { streak++; P().trainer.correct++; if (streak > P().trainer.best) P().trainer.best = streak; DQ.addXP(5, b); if (streak === 10) DQ.toast({ icon: '🔥', title: '10 in a row!', body: 'Your eye for signals is getting sharp.', kind: 'gold' }); } else streak = 0;
          DQ.save();
          grid.querySelectorAll('.choice').forEach((c) => { c.disabled = true; });
          b.classList.add(ok ? 'right' : 'wrong');
          if (!ok) grid.querySelector(`[data-w="${wid}"]`).classList.add('right');
          textBox.innerHTML = highlight(text, sig, DQ.W[wid].color);
          fb.className = 'fb show ' + (ok ? 'good' : 'bad');
          fb.replaceChildren(el('div', { class: 'row-gap' }, ok ? '✅ Nice eye!' : '❌ This one needs', wchip(wid)), el('p', null, '🔦 ' + why),
            alts.length ? el('p', { class: 'muted small' }, 'Also works: ', alts.map((a) => wchip(a))) : '');
          nextBtn.style.display = '';
          keyHint.replaceChildren(el('kbd', null, '↵'), 'next problem');
          drawHud();
          DQ.updateXP();
        } }, el('span', { class: 'big-e' }, w.emoji), el('span', null, el('b', null, w.name), el('small', null, w.real)));
        return b;
      }));
      stage.replaceChildren(el('div', { class: 'drill card' }, el('div', { class: 'mini-h' }, '📜 Problem'), textBox, el('div', { class: 'mini-h' }, 'Which weapon do you grab?'), grid, fb, el('div', { class: 'step-foot' }, nextBtn, keyHint)));
      drawHud();
    }
    DQ.pageKeys = (e) => {
      if (typingIn(e.target)) return;
      if (/^[1-4]$/.test(e.key) && !answered) { const b = stage.querySelectorAll('.choice')[+e.key - 1]; if (b) { b.click(); e.preventDefault(); } }
      else if ((e.key === 'Enter' || e.key.toLowerCase() === 'n') && answered) { deal(); e.preventDefault(); }
    };
    deal();
    return el('div', { class: 'trainer-wrap' },
      el('header', { class: 'page-h' }, el('div', { class: 'eyebrow' }, 'Reflex training'), el('h1', null, '⚡ Signal Trainer'),
        el('p', { class: 'lead' }, 'Read the problem once. Spot the giveaway words. Grab the weapon. After each answer the signal words light up, so your eye learns where to look. Aim for 10 in a row.')),
      hud, stage);
  }

  // ───────── DECODER
  const SAMPLES = [
    ['Rotting fruit', 'You are given an m x n grid where each cell is empty (0), a fresh orange (1) or a rotten orange (2). Every minute, any fresh orange that is 4-directionally adjacent to a rotten orange becomes rotten. Return the minimum number of minutes that must elapse until no cell has a fresh orange. If impossible, return -1.\n\nConstraints:\n1 <= m, n <= 10'],
    ['Ship packages', 'A conveyor belt has packages with given weights that must be shipped within days days, in the given order. Each day we load packages without exceeding the ship\'s capacity. Return the least weight capacity of the ship that will result in all packages being shipped within days days.\n\nConstraints:\n1 <= days <= weights.length <= 5 * 10^4\n1 <= weights[i] <= 500'],
    ['Course order', 'A student must complete numCourses classes numbered 0 to numCourses - 1. Each pair prerequisites[i] = [a, b] says class b must be completed before class a. Return any order that completes every class, or an empty array if no such order exists.\n\nConstraints:\n1 <= numCourses <= 2000\n0 <= prerequisites.length <= numCourses * (numCourses - 1)'],
    ['Count subarrays', 'Given an integer array nums and an integer k, return the total number of subarrays whose sum equals k. A subarray is a contiguous non-empty sequence of elements. The array may contain negative numbers.\n\nConstraints:\n1 <= nums.length <= 2 * 10^4\n-1000 <= nums[i] <= 1000'],
  ];
  function parseConstraints(text) {
    const toNum = (raw) => {
      let s = raw.replace(/[,\s]/g, '').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, (c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c));
      let m;
      if ((m = s.match(/^(?:(\d+)\*)?10\^(\d+)$/))) return (m[1] ? +m[1] : 1) * 10 ** +m[2];
      if ((m = s.match(/^(\d+)e(\d+)$/i))) return +m[1] * 10 ** +m[2];
      // "105" / "2*104": superscripts flattened by copy-paste (10⁵, 2 * 10⁴). Plain 100–102 stay as-is.
      if ((m = s.match(/^(?:(\d+)\*)?10([3-9])$/))) return (m[1] ? +m[1] : 1) * 10 ** +m[2];
      return +s;
    };
    const out = [];
    text.split(/\n/).forEach((line) => {
      const m = line.match(/(?:<=|≤|<)\s*((?:\d+\s*\*\s*)?\d+(?:\s*\^\s*\d+|[⁰¹²³⁴⁵⁶⁷⁸⁹]+|e\d+)?)/i);
      if (!m) return;
      let v = toNum(m[1]);
      if (!Number.isFinite(v)) return;
      if (/\bm\s*,\s*n\b|\bm\s*[x×*]\s*n\b/i.test(line)) v *= v; // grid: m × n cells
      const label = line.split(/<=|≤|</)[0] + line.split(/<=|≤|</).slice(-2, -1).join('');
      const isSize = /length|\bn\b|\bm\b|size|number of|nodes|rows|cols|days|\.len|words|courses|vertices|edges/i.test(label) || /\bnum[A-Z]/.test(label);
      out.push({ line: line.trim(), v, isSize });
    });
    return out;
  }
  function budgetFor(n) {
    if (n <= 10) return DQ.BUDGET[0]; if (n <= 20) return DQ.BUDGET[1]; if (n <= 500) return DQ.BUDGET[2];
    if (n <= 5000) return DQ.BUDGET[3]; if (n <= 2e6) return DQ.BUDGET[4]; return DQ.BUDGET[5];
  }

  function decoder() {
    DQ.setCrumbs([['Decoder']]);
    const ta = el('textarea', { class: 'decoder-in', rows: 9, placeholder: 'Paste a LeetCode problem here, including the Constraints section…', 'aria-label': 'Problem text', onkeydown: (e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); run(); } } });
    const out = el('div', { class: 'decoder-out' });
    const run = () => {
      const text = ta.value.trim();
      if (!text) { out.replaceChildren(el('p', { class: 'muted' }, 'Paste a problem first.')); return; }
      const score = {}, reasons = {}, ranges = [];
      DQ.RULES.forEach(([w, re, weight, why]) => {
        re.lastIndex = 0;
        let m, hits = 0;
        while ((m = re.exec(text)) && hits < 4) {
          hits++;
          ranges.push([m.index, m.index + m[0].length, w]);
          (reasons[w] = reasons[w] || new Map()).set(why, m[0]);
          if (!m[0].length) re.lastIndex++;
        }
        if (hits) score[w] = (score[w] || 0) + weight * Math.min(hits, 2);
      });
      const cons = parseConstraints(text);
      const sizes = cons.filter((c) => c.isSize).map((c) => c.v);
      const n = sizes.length ? Math.max(...sizes) : null;
      const vals = cons.filter((c) => !c.isSize).map((c) => c.v);
      const bigVal = vals.length && Math.max(...vals) >= 1e7;
      const bud = n ? budgetFor(n) : null;
      if (bud) bud.ok.forEach((w) => { if (score[w]) score[w] += 2; });
      if (n && n <= 20) { score.explorer = (score.explorer || 0) + 2; (reasons.explorer = reasons.explorer || new Map()).set(`tiny n (${n}) → trying every combination is affordable`, ''); }
      if (n && n > 5000) ['fists'].forEach((w) => delete score[w]);
      if (bigVal) { score.sniper = (score.sniper || 0) + 1; (reasons.sniper = reasons.sniper || new Map()).set('values up to 10⁷+ → if you must search over values, binary search them', ''); }
      const ranked = Object.entries(score).sort((a, b) => b[1] - a[1]).slice(0, 4);
      const top = ranked[0] ? ranked[0][1] : 1;

      // highlight text (non-overlapping, first wins)
      ranges.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
      let h = '', last = 0;
      ranges.forEach(([s, e, w]) => { if (s < last) return; h += esc(text.slice(last, s)) + `<mark style="--w:${DQ.W[w].color}" title="${DQ.W[w].name}">${esc(text.slice(s, e))}</mark>`; last = e; });
      h += esc(text.slice(last));

      const best = ranked[0] && DQ.W[ranked[0][0]];
      out.replaceChildren(
        el('div', { class: 'grid2' },
          el('div', { class: 'card' }, el('div', { class: 'mini-h' }, '🔦 Signals found'), el('div', { class: 'decoded', html: h })),
          el('div', { class: 'card' }, el('div', { class: 'mini-h' }, '📐 Constraint scout'),
            n ? el('div', null, el('p', null, 'Input size up to ', el('b', null, n.toLocaleString()), ' → you can afford about ', el('b', null, bud.big), '.'), el('p', { class: 'muted' }, bud.note), el('div', { class: 'row-wrap' }, bud.ok.map((w) => wchip(w))))
              : el('p', { class: 'muted' }, 'No size constraint detected. Include lines like "1 <= nums.length <= 10^5" for a speed budget.'),
            cons.length ? el('ul', { class: 'cons' }, cons.map((c) => el('li', null, el('code', null, c.line), ' → ', c.v.toLocaleString(), c.isSize ? ' (size)' : ' (value)'))) : '')),
        el('div', { class: 'mini-h', style: { marginTop: '18px' } }, '🎯 Weapon suggestions'),
        ranked.length ? el('div', { class: 'ranked' }, ranked.map(([w, s], i) => el('div', { class: 'rank-row', style: { '--w': DQ.W[w].color } },
          el('div', { class: 'rank-head' }, el('span', { class: 'rank-n' }, '#' + (i + 1)), wchip(w, { real: true }), el('div', { class: 'conf' }, el('span', { style: { width: (s / top) * 100 + '%' } }))),
          el('ul', null, [...(reasons[w] || new Map())].map(([why, hit]) => el('li', null, hit ? el('code', null, hit) : '', hit ? ' → ' : '', why))))))
          : el('p', { class: 'muted' }, 'No strong signals found. Run the Battle Plan: brute force first, then hunt the waste. Or try the chooser on the Mindset page.'),
        best ? el('div', { class: 'card plan-card' }, el('div', { class: 'mini-h' }, '🗺️ Your battle plan for this problem'),
          el('ol', { class: 'checklist' },
            el('li', null, el('b', null, 'Understand: '), 'restate input → output in one sentence. What exactly is returned?'),
            el('li', null, el('b', null, 'By hand: '), 'solve a 4–6 element version on paper. Notice what you kept in your head.'),
            el('li', null, el('b', null, 'Fists: '), 'what is the brute force, and its cost? ', bud ? `Your budget is ${bud.big}.` : ''),
            el('li', null, el('b', null, 'Waste → weapon: '), 'most likely ', wchip(best.id), '. Check its signals and traps on the weapon page.'),
            el('li', null, el('b', null, 'Build with the template: '), el('ol', { class: 'sub-ol' }, best.think.map((t) => el('li', null, t)))),
            el('li', null, el('b', null, 'Break it: '), 'empty / single element / duplicates / negatives / max size.')),
          el('div', { class: 'row-gap' }, el('a', { class: 'btn', href: '#/weapon/' + best.id }, `Open ${best.emoji} ${best.name} →`),
            ...DQ.MISSIONS.filter((m) => m.w === best.id).slice(0, 1).map((m) => el('a', { class: 'btn ghost', href: '#/mission/' + m.id }, 'Practice mission: ' + m.title)))) : '',
        el('p', { class: 'muted small' }, '⚠️ The decoder is a keyword-and-constraint heuristic, a helpful scout and not an oracle. Signals can lie (see Scope vs Mile Markers). Always confirm with the weapon\'s requirements.'));
    };
    return el('div', null,
      el('header', { class: 'page-h' }, el('div', { class: 'eyebrow' }, 'Scout any problem'), el('h1', null, '🔬 Problem Decoder'),
        el('p', { class: 'lead' }, 'Paste any LeetCode problem. The decoder highlights the signal words, reads the constraints to work out your speed budget, ranks likely weapons, and writes a battle plan. Try guessing the weapon before you click Decode.')),
      el('div', { class: 'card' }, ta,
        el('div', { class: 'row-gap', style: { marginTop: '10px' } }, el('button', { class: 'btn', onclick: run }, '🔬 Decode'), DQ.kbd('⌘', '↵'), el('span', { class: 'muted small' }, 'or try a sample:'),
          SAMPLES.map(([t, txt]) => el('button', { class: 'btn ghost sm', onclick: () => { ta.value = txt; run(); } }, t)))),
      out);
  }

  const notFound = () => { DQ.setCrumbs([['Not found']]); return el('div', { class: 'empty', style: { marginTop: '40px' } }, el('div', { class: 'big-e' }, '🗺️'), el('h2', null, 'Lost in the map'), el('p', null, 'That page doesn\'t exist.'), el('a', { class: 'btn', href: '#/' }, 'Back to base')); };

  // ───────── router
  const routes = [
    [/^#?\/?$/, home], [/^#\/mindset$/, mindset], [/^#\/arsenal$/, arsenal], [/^#\/weapon\/([\w-]+)$/, weapon],
    [/^#\/missions$/, missions], [/^#\/mission\/([\w-]+)$/, mission], [/^#\/trainer$/, trainer], [/^#\/decoder$/, decoder], ...DQ.pages,
  ];
  DQ.ui = { wchip, diffBadge, notFound };
  function route() {
    DQ.cleanup.forEach((f) => f());
    DQ.cleanup = [];
    DQ.pageKeys = null;
    const h = location.hash || '#/';
    const hit = routes.find(([re]) => re.test(h));
    app.replaceChildren(hit ? hit[1](...h.match(hit[0]).slice(1)) : notFound());
    const top = h.split('/')[1] || '';
    const sect = top === 'weapon' ? 'arsenal' : top === 'mission' ? 'missions' : top;
    document.querySelectorAll('[data-r]').forEach((a) => {
      const on = a.dataset.r === sect;
      a.classList.toggle('on', on);
      on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
    });
    window.scrollTo(0, 0);
    app.focus({ preventScroll: true });
    DQ.updateXP();
  }
  window.addEventListener('hashchange', route);
  DQ.route = route;
  route();
})();
