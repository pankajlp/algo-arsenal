# 🎯 Algo Arsenal

**Play it: https://pankajlp.github.io/algo-arsenal/**

Learn DSA like a game. Every pattern is a **weapon**, every LeetCode problem is a **mission**, and the goal is to learn *how to think*, not to memorize answers.

## Run it

No build step and no dependencies. From this folder:

```bash
python3 -m http.server 5178
```

Then open http://localhost:5178. Opening `index.html` directly also works.

## What's inside

| Page | What it teaches |
|---|---|
| 🧠 **Mindset** | The 7-step Battle Plan, a constraint → complexity cheat sheet, a live complexity lab, an interactive "which weapon?" chooser (now with graph, trie and interval branches), "knife vs sniper" comparisons, and 8 moves for when you're stuck |
| 🗡️ **Arsenal** | 20 weapons (Brute Force, Greedy, Hash Map, Prefix Sum, Heap, Trie, Two Pointers, Sliding Window, Fast/Slow, Binary Search, Stack, Monotonic Stack, Intervals, BFS, DFS/Backtracking, Tree Recursion, Topological Sort, Union-Find, Dijkstra, DP), each with a game analogy, an "explain like I'm 8", signals, traps, how it thinks, an animated step-through visualizer, and a template in Python and JS |
| 🎮 **Missions** | 33 LeetCode problems taught step by step and grouped by topic (arrays, stacks, binary search, linked lists, heaps, DP, backtracking, trees, graphs, tries, intervals). The weapon stays hidden until you work it out, and you write and run the code yourself |
| 👹 **Boss Fights** | 12 original problems with no topic label. Commit to a plan, write Python or JavaScript, and run it against hidden tests, most with a large case that catches slow solutions. Hints cost stars |
| ⚡ **Signal Trainer** | Rapid-fire pattern recognition. After you answer, the giveaway words light up |
| 🔬 **Decoder** | Paste any problem. It highlights signal words, reads constraints to work out a speed budget, ranks weapons and writes a battle plan |

Progress (XP, ranks, cleared missions) is saved in your browser's localStorage.

## Getting around

- **⌘K / Ctrl K** (or **/**) opens search across every weapon, mission and page.
- In missions, **1–4** answers and **Enter** continues. In the trainer, **1–4** answers and **Enter** deals the next problem.
- Light and dark mode follow your system; the toggle in the sidebar (or top bar on phones) overrides it.
- Desktop gets a sidebar with your rank and "up next"; phones get a bottom tab bar.

## Checking the solutions

Every mission and boss solution is run against tests in both languages, and boss solutions are compared with brute force on random inputs:

```bash
node tools/verify.mjs
```

Python in the browser runs on [Pyodide](https://pyodide.org), downloaded the first time you press Run. JavaScript needs no download.

## Adding content

- **New boss:** add an entry to `js/data/bosses.js`, plus a brute-force version in `tools/brute.py`.
- Every mission needs tests in `js/data/tests.js`.

- **New weapon:** add an entry to `js/data/weapons.js`.
- **New mission:** add an entry to `js/data/missions.js`, `missions-2.js` or `missions-3.js`, and list its id in `DQ.TOPICS` (bottom of `missions-2.js`). Step types are `mcq`, `weapon`, `think`, `order`, `viz` and `code`.
- **New trainer drill / decoder rule:** edit `js/data/trainer.js`. A drill's optional 5th field lists other weapons that also work, so they're never shown as wrong answers.
- **App shell** (theme, search, toasts, keyboard, progress panel) lives in `js/shell.js`; pages live in `js/app.js`.
- **New animation:** add a `{ title, inputs, frames(), render() }` object in `js/viz.js` plus a default input.
