// Missions, part 2: Graphs, Tries and Intervals.
DQ.MISSIONS.push(
  // ───────────────────────────── Graphs 1. Clone Graph
  {
    id: 'clone-graph', lc: 133, slug: 'clone-graph', title: 'Clone Graph', diff: 'Medium', w: 'explorer',
    story: 'You must photocopy a spider web: every knot and every thread. The copy has to be a separate web with exactly the same shape.',
    statement: 'Given a reference to a node in a connected undirected graph, return a <b>deep copy</b> (clone) of the graph. Each node has a <code>val</code> and a list of <code>neighbors</code>.',
    example: 'adjList = [[2,4],[1,3],[2,4],[1,3]]  →  a new graph with the same square shape 1–2–3–4–1',
    steps: [
      { type: 'mcq', phase: 'understand', q: 'What does "deep copy" mean here?',
        choices: [
          ['Return the same node object', false, 'That\'s not a copy at all: changing it changes the original.'],
          ['Brand-new node objects with the same values AND the same connections between them', true, 'Yes: new nodes, same shape. No pointer in the copy may lead back into the original graph.'],
          ['Copy the values into a list', false, 'We must return a graph, not a list.'],
        ],
        insight: 'First graph question, always: <b>how is the graph given?</b> Here each node holds a list of its neighbors (an adjacency list).' },
      { type: 'think', phase: 'hand', q: 'Clone the square 1–2–3–4–1 by hand. Start at 1, copy it, then follow its neighbors. What goes wrong when you reach 4 and look at ITS neighbors?',
        a: '4\'s neighbors are 1 and 3, and you <b>already made copies</b> of them! Copying them again creates duplicates, and following the square you\'d loop around forever. You need to <b>remember which original nodes already have a copy</b>.' },
      { type: 'mcq', phase: 'waste', q: 'Graphs can contain cycles. What prevents infinite loops AND duplicate copies?',
        choices: [
          ['A map: original node → its copy. Check it before creating anything', true, 'One map does two jobs: it is the "visited" set, and it\'s how you find a neighbor\'s copy to wire it up.'],
          ['Only copy nodes with smaller values', false, 'Values say nothing about what you\'ve already visited.'],
          ['Limit the recursion depth', false, 'Then you\'d miss parts of the graph.'],
        ] },
      { type: 'weapon', phase: 'weapon', q: 'Pick a weapon to walk every node of the graph. (More than one is right!)',
        choices: [
          ['explorer', true, 'DFS: copy a node, then recursively copy its neighbors.'],
          ['ripple', true, 'BFS works just as well: queue the originals and create copies as you discover them.'],
          ['questchain', false, 'There are no dependencies or ordering rules here.'],
          ['sniper', false, 'Nothing is sorted.'],
        ],
        insight: 'Signal → weapon: <b>visit every node of a graph</b> → 🧭 Explorer (DFS) or 🌊 Ripple (BFS), always with a 📡 Radar as the "visited" map.' },
      { type: 'order', phase: 'build', q: 'Build clone(node) in order.',
        items: ['If node is already in the map → return its copy', 'Create copy = Node(node.val)', 'Store map[node] = copy (BEFORE touching neighbors!)', 'For each neighbor: copy.neighbors.append(clone(neighbor))', 'Return copy'],
        insight: 'Why store the copy before visiting neighbors? A neighbor may lead straight back to this node (a cycle), and it must find the copy already waiting in the map.' },
      { type: 'viz', phase: 'watch', q: 'Watch the original (left) and the copy (right) grow together.', viz: 'clone', input: { edges: '1-2, 2-3, 3-4, 4-1', start: '1' } },
      { type: 'code', phase: 'code', q: 'Plan → code.',
        code: {
          python: `class Solution:
    def cloneGraph(self, node):
        clones = {}                      # original -> copy (also "visited")
        def clone(cur):
            if cur in clones:
                return clones[cur]
            copy = Node(cur.val)
            clones[cur] = copy           # register BEFORE recursing
            for nb in cur.neighbors:
                copy.neighbors.append(clone(nb))
            return copy
        return clone(node) if node else None`,
          javascript: `var cloneGraph = function (node) {
  const clones = new Map();            // original -> copy (also "visited")
  const clone = (cur) => {
    if (clones.has(cur)) return clones.get(cur);
    const copy = new _Node(cur.val, []);
    clones.set(cur, copy);             // register BEFORE recursing
    for (const nb of cur.neighbors) copy.neighbors.push(clone(nb));
    return copy;
  };
  return node ? clone(node) : null;
};`,
        } },
      { type: 'mcq', phase: 'edge', q: 'The input is a single node with no neighbors. What do we return?',
        choices: [
          ['One new node with an empty neighbor list', true, 'clone() makes the copy, the loop runs zero times, done.'],
          ['null', false, 'Only an empty graph (node = null) returns null.'],
          ['The same node', false, 'It must be a new object.'],
        ] },
    ],
    takeaway: '<b>Walking a graph = 🧭 Explorer or 🌊 Ripple + a "visited" map.</b> Without "visited", cycles trap you forever.',
    transfer: [['Number of Provinces', 547, 'number-of-provinces', 'alliance'], ['Keys and Rooms', 841, 'keys-and-rooms', 'explorer'], ['Find if Path Exists in Graph', 1971, 'find-if-path-exists-in-graph', 'explorer'], ['Copy List with Random Pointer', 138, 'copy-list-with-random-pointer', 'radar']],
  },

  // ───────────────────────────── Graphs 2. Rotting Oranges
  {
    id: 'rotting-oranges', lc: 994, slug: 'rotting-oranges', title: 'Rotting Oranges', diff: 'Medium', w: 'ripple',
    story: 'A crate of oranges. Every minute, rot spreads from each rotten orange to every fresh orange touching it. How long until the whole crate is rotten?',
    statement: 'In a grid, <code>0</code> = empty, <code>1</code> = fresh orange, <code>2</code> = rotten orange. Each minute, fresh oranges 4-directionally next to a rotten one become rotten. Return the minimum number of minutes until no fresh orange remains, or <code>-1</code> if that\'s impossible.',
    example: '[[2,1,1],[1,1,0],[0,1,1]]  →  4',
    steps: [
      { type: 'mcq', phase: 'understand', q: 'When is the answer −1?',
        choices: [
          ['When some fresh orange can never be reached because empty cells cut it off', true, 'Rot only travels through touching oranges.'],
          ['When there are no rotten oranges at the start', false, 'Close, but if there are also no FRESH oranges the answer is 0.'],
          ['When the grid is big', false, 'Size doesn\'t matter.'],
        ] },
      { type: 'think', phase: 'hand', q: 'Step through the example minute by minute. What SHAPE does the rot make as it spreads?',
        a: 'Minute 1: the neighbors of (0,0) rot. Minute 2: their neighbors. And so on… It spreads in <b>rings (layers)</b>, exactly like a ripple in water. Number of layers = number of minutes.' },
      { type: 'mcq', phase: 'brute', q: 'Fists: every minute, scan the WHOLE grid and rot anything next to rot. How slow can that get?',
        choices: [
          ['O((rows × cols)²): up to rows × cols minutes, each one a full scan', true, 'A long snake of oranges forces a full scan for every single minute.'],
          ['O(rows × cols)', false, 'That\'s our goal, not the brute force.'],
          ['O(log n)', false, 'We can\'t even look at every cell in log time.'],
        ],
        insight: 'The waste: every scan re-checks cells that didn\'t change. Only the oranges that JUST rotted can spread next minute.' },
      { type: 'mcq', phase: 'waste', q: 'There are several rotten oranges at the start. Where should the ripple begin?',
        choices: [
          ['Put ALL of them in the queue at minute 0, since they spread at the same time', true, 'Multi-source BFS: one ripple, many stones dropped at once.'],
          ['Run a separate BFS from each rotten orange', false, 'That repeats work, and combining their times correctly gets messy.'],
          ['Start from the top-left corner', false, 'Rot only spreads from rotten oranges.'],
        ] },
      { type: 'weapon', phase: 'weapon', q: 'Pick your weapon.',
        choices: [
          ['ripple', true, 'Multi-source BFS: each layer of the queue is exactly one minute.'],
          ['explorer', false, 'DFS dives deep down one path, so it doesn\'t give "minimum minutes" naturally.'],
          ['gps', false, 'Every spread takes exactly 1 minute. With no weights, plain BFS is enough.'],
          ['savepoint', false, 'No overlapping sub-problems here.'],
        ],
        insight: 'Signal → weapon: <b>spreads every minute + minimum time</b> → 🌊 Ripple, starting from every source at once.' },
      { type: 'order', phase: 'build', q: 'Build the plan.',
        items: ['Queue every rotten orange; count the fresh ones', 'While the queue has oranges and fresh > 0: minutes += 1', 'Process exactly ONE layer (the current queue size)', 'Each fresh neighbor → make it rotten, fresh −= 1, queue it', 'Return minutes if fresh == 0, otherwise −1'] },
      { type: 'viz', phase: 'watch', q: 'Watch the rot ripple out minute by minute. Try making an orange unreachable!', viz: 'rot', input: { grid: '211\n110\n011' } },
      { type: 'code', phase: 'code', q: 'Plan → code.',
        code: {
          python: `from collections import deque

class Solution:
    def orangesRotting(self, grid):
        R, C = len(grid), len(grid[0])
        q, fresh = deque(), 0
        for r in range(R):
            for c in range(C):
                if grid[r][c] == 2:
                    q.append((r, c))
                elif grid[r][c] == 1:
                    fresh += 1
        minutes = 0
        while q and fresh:
            minutes += 1
            for _ in range(len(q)):              # one layer = one minute
                r, c = q.popleft()
                for x, y in ((r+1,c), (r-1,c), (r,c+1), (r,c-1)):
                    if 0 <= x < R and 0 <= y < C and grid[x][y] == 1:
                        grid[x][y] = 2
                        fresh -= 1
                        q.append((x, y))
        return minutes if fresh == 0 else -1`,
          javascript: `var orangesRotting = function (grid) {
  const R = grid.length, C = grid[0].length;
  let layer = [], fresh = 0, minutes = 0;
  for (let r = 0; r < R; r++)
    for (let c = 0; c < C; c++) {
      if (grid[r][c] === 2) layer.push([r, c]);
      else if (grid[r][c] === 1) fresh++;
    }
  while (layer.length && fresh) {
    minutes++;
    const next = [];                         // one layer = one minute
    for (const [r, c] of layer)
      for (const [x, y] of [[r+1,c],[r-1,c],[r,c+1],[r,c-1]])
        if (x >= 0 && x < R && y >= 0 && y < C && grid[x][y] === 1) {
          grid[x][y] = 2; fresh--; next.push([x, y]);
        }
    layer = next;
  }
  return fresh === 0 ? minutes : -1;
};`,
        } },
      { type: 'mcq', phase: 'edge', q: 'Grid <code>[[0]]</code>: no oranges at all. What\'s the answer?',
        choices: [
          ['0: nothing is fresh, so no time has to pass', true, 'The loop never runs and fresh is already 0.'],
          ['−1', false, 'There\'s no fresh orange left un-rotted, so it\'s not impossible.'],
          ['1', false, 'No minute needs to pass.'],
        ] },
    ],
    takeaway: '<b>Many things spreading at once, minute by minute</b> → put every source in ONE 🌊 Ripple queue.',
    transfer: [['01 Matrix', 542, '01-matrix', 'ripple'], ['As Far from Land as Possible', 1162, 'as-far-from-land-as-possible', 'ripple'], ['Shortest Path in Binary Matrix', 1091, 'shortest-path-in-binary-matrix', 'ripple'], ['Pacific Atlantic Water Flow', 417, 'pacific-atlantic-water-flow', 'explorer']],
  },

  // ───────────────────────────── Graphs 3. Course Schedule
  {
    id: 'course-schedule', lc: 207, slug: 'course-schedule', title: 'Course Schedule', diff: 'Medium', w: 'questchain',
    story: 'Your university has rules like "take Math 101 before Physics 201". Can you finish ALL the courses, or do some rules trap you in a loop?',
    statement: 'There are <code>numCourses</code> courses labeled 0..n−1. <code>prerequisites[i] = [a, b]</code> means you must take course b before course a. Return true if you can finish every course.',
    example: 'numCourses = 2, prerequisites = [[1,0]]        → true\nnumCourses = 2, prerequisites = [[1,0],[0,1]]  → false',
    steps: [
      { type: 'mcq', phase: 'understand', q: '<code>[1, 0]</code> means…',
        choices: [
          ['Take course 0 before course 1 (an arrow 0 → 1)', true, 'The pair is [course, prerequisite]. Drawing an arrow "before → after" removes all confusion.'],
          ['Take course 1 before course 0', false, 'Read carefully: [a, b] means take b first.'],
          ['Courses 0 and 1 are the same course', false, 'No.'],
        ],
        insight: 'Draw it! Courses are nodes and rules are <b>directed</b> arrows. Now it\'s a graph problem.' },
      { type: 'think', phase: 'hand', q: 'Courses 0..3 with arrows 0→1, 0→2, 1→3, 2→3. Which course can you take FIRST? Then what?',
        a: 'Course 0, because no arrows point into it (zero prerequisites). Taking it unlocks 1 and 2. Taking both unlocks 3. You always start with whatever has <b>zero locks</b>.' },
      { type: 'mcq', phase: 'waste', q: 'When is finishing impossible?',
        choices: [
          ['When courses depend on each other in a circle (0→1→2→0)', true, 'A cycle: nobody in the circle ever reaches zero locks.'],
          ['When there are many courses', false, 'Size doesn\'t matter.'],
          ['When a course has two prerequisites', false, 'That\'s fine. Just take both first.'],
        ],
        insight: 'So the real question is: <b>does this directed graph contain a cycle?</b>' },
      { type: 'mcq', phase: 'brute', q: 'Fists: try every possible ordering of the courses and check the rules. Cost?',
        choices: [
          ['O(n!) orderings', true, '10 courses = 3.6 million orders. 2,000 courses = never finishes.'],
          ['O(n²)', false, 'There are n! orderings, far more than n².'],
          ['O(n)', false, 'No.'],
        ] },
      { type: 'weapon', phase: 'weapon', q: 'Pick your weapon.',
        choices: [
          ['questchain', true, 'Topological sort (Kahn\'s algorithm): keep taking zero-lock courses.'],
          ['ripple', false, 'Close cousin! Kahn\'s algorithm IS a BFS, but it\'s driven by lock counts (indegrees). That idea is the Quest Chain.'],
          ['alliance', false, 'Union-Find handles undirected connections. It can\'t see arrow directions.'],
          ['savepoint', false, 'No overlapping sub-problems to save.'],
        ],
        insight: 'Signal → weapon: <b>prerequisites / dependencies / ordering</b> → ⛓️ Quest Chain.' },
      { type: 'order', phase: 'build', q: 'Build the plan.',
        items: ['Draw arrows b → a and count each course\'s locks (indegree)', 'Queue every course with 0 locks', 'Pop a course: taken += 1', 'For each course it unlocks: locks −= 1; if it hits 0 → queue it', 'Return taken == numCourses'] },
      { type: 'viz', phase: 'watch', q: 'Watch the locks fall. Then add <code>4>1</code> to the arrows and run it again to see a cycle.', viz: 'topo', input: { n: '6', edges: '0>1, 0>2, 1>3, 2>3, 3>4, 5>4' } },
      { type: 'code', phase: 'code', q: 'Plan → code.',
        code: {
          python: `from collections import deque

class Solution:
    def canFinish(self, numCourses, prerequisites):
        unlocks = [[] for _ in range(numCourses)]
        locks = [0] * numCourses
        for course, pre in prerequisites:
            unlocks[pre].append(course)
            locks[course] += 1
        q = deque(c for c in range(numCourses) if locks[c] == 0)
        taken = 0
        while q:
            c = q.popleft()
            taken += 1
            for nxt in unlocks[c]:
                locks[nxt] -= 1
                if locks[nxt] == 0:
                    q.append(nxt)
        return taken == numCourses`,
          javascript: `var canFinish = function (numCourses, prerequisites) {
  const unlocks = Array.from({ length: numCourses }, () => []);
  const locks = new Array(numCourses).fill(0);
  for (const [course, pre] of prerequisites) { unlocks[pre].push(course); locks[course]++; }
  const q = [];
  for (let c = 0; c < numCourses; c++) if (locks[c] === 0) q.push(c);
  let taken = 0;
  while (taken < q.length) {           // q[taken] is the queue front
    const c = q[taken++];
    for (const nxt of unlocks[c]) if (--locks[nxt] === 0) q.push(nxt);
  }
  return taken === numCourses;
};`,
        } },
      { type: 'mcq', phase: 'edge', q: 'A course lists itself as a prerequisite: <code>[[0, 0]]</code>. What happens?',
        choices: [
          ['Course 0 always has 1 lock and never enters the queue → false', true, 'A self-loop is the smallest possible cycle, and the algorithm handles it with no special case.'],
          ['It returns true', false, 'Course 0 can never reach zero locks.'],
          ['It crashes', false, 'No special case is needed.'],
        ] },
    ],
    takeaway: '<b>Prerequisites / dependencies</b> → ⛓️ Quest Chain. Being unable to take everything means there\'s a cycle.',
    transfer: [['Course Schedule II', 210, 'course-schedule-ii', 'questchain'], ['Course Schedule IV', 1462, 'course-schedule-iv', 'questchain'], ['Find Eventual Safe States', 802, 'find-eventual-safe-states', 'questchain'], ['Minimum Height Trees', 310, 'minimum-height-trees', 'questchain']],
  },

  // ───────────────────────────── Graphs 4. Redundant Connection
  {
    id: 'redundant-connection', lc: 684, slug: 'redundant-connection', title: 'Redundant Connection', diff: 'Medium', w: 'alliance',
    story: 'Villages were connected by roads into a tree: every village reachable, no loops. Then someone built ONE extra road. Find the road you can remove.',
    statement: 'A graph started as a tree with n nodes (labeled 1..n) and one extra edge was added. Given <code>edges</code>, return an edge that can be removed so the result is a tree again. If there are several answers, return the one that appears last in the input.',
    example: 'edges = [[1,2],[1,3],[2,3]]  →  [2,3]',
    steps: [
      { type: 'mcq', phase: 'understand', q: 'A tree with n nodes has exactly how many edges?',
        choices: [
          ['n − 1', true, 'So n edges on n nodes means exactly one edge is extra, and it creates a loop.'],
          ['n', false, 'n edges on n nodes always contains a loop.'],
          ['n + 1', false, 'Too many.'],
        ] },
      { type: 'think', phase: 'hand', q: 'Build the roads one at a time: 1–2, then 1–3, then 2–3. At which road does something strange happen?',
        a: 'At 2–3: villages 2 and 3 were <b>already connected</b> (2 → 1 → 3). A road between two places that are already connected closes a loop. That road is the redundant one.' },
      { type: 'mcq', phase: 'brute', q: 'Fists: for each new road, run a DFS to check whether its two ends are already connected. Cost?',
        choices: [
          ['O(n²): n roads × an O(n) search each', true, 'Fine for n = 1,000, but it re-explores the same villages over and over.'],
          ['O(n)', false, 'A single DFS can already be O(n).'],
          ['O(2ⁿ)', false, 'Not that bad.'],
        ] },
      { type: 'think', phase: 'waste', q: 'Every DFS rediscovers "who is connected to whom" from scratch. What if every group of connected villages had a LEADER?',
        a: 'Then "are 2 and 3 connected?" becomes "do 2 and 3 have the same leader?". A road between two different groups means: merge them (one leader now follows the other). Each question takes almost O(1) instead of a whole DFS.' },
      { type: 'weapon', phase: 'weapon', q: 'Pick your weapon.',
        choices: [
          ['alliance', true, 'Union-Find: find the leaders, merge the groups. Same leader = redundant road.'],
          ['explorer', false, 'A DFS per road works, but that\'s the O(n²) brute force above.'],
          ['questchain', false, 'Topological sort is for directed dependencies. These roads have no direction.'],
          ['gps', false, 'No weights and no shortest paths here.'],
        ],
        insight: 'Signal → weapon: <b>edges arrive one by one + "already connected?"</b> → 🤝 Alliance.' },
      { type: 'order', phase: 'build', q: 'Build the plan.',
        items: ['parent[i] = i for every village (each one leads itself)', 'find(x): follow parent links up to the top leader', 'For each road (a, b): compare find(a) with find(b)', 'Same leader → already connected → return [a, b]', 'Different leaders → union: one leader now follows the other'] },
      { type: 'viz', phase: 'watch', q: 'Watch the clans merge. Colors show who belongs to which leader 👑.', viz: 'unionfind', input: { edges: '1-2, 2-3, 3-4, 1-4, 1-5' } },
      { type: 'code', phase: 'code', q: 'Plan → code.',
        code: {
          python: `class Solution:
    def findRedundantConnection(self, edges):
        parent = list(range(len(edges) + 1))
        def find(x):
            while parent[x] != x:
                parent[x] = parent[parent[x]]   # path compression
                x = parent[x]
            return x
        for a, b in edges:
            ra, rb = find(a), find(b)
            if ra == rb:
                return [a, b]                   # already allies → loop
            parent[ra] = rb                     # merge the clans`,
          javascript: `var findRedundantConnection = function (edges) {
  const parent = Array.from({ length: edges.length + 1 }, (_, i) => i);
  const find = (x) => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];       // path compression
      x = parent[x];
    }
    return x;
  };
  for (const [a, b] of edges) {
    const ra = find(a), rb = find(b);
    if (ra === rb) return [a, b];          // already allies → loop
    parent[ra] = rb;                       // merge the clans
  }
};`,
        } },
      { type: 'mcq', phase: 'edge', q: 'Why bother with path compression?',
        choices: [
          ['Without it, leader chains can grow into a long line, making every find O(n)', true, 'With compression (and union by size), finds are practically O(1).'],
          ['It changes the answer', false, 'Only the speed changes.'],
          ['It doesn\'t matter', false, 'Try the roads 1–2, 2–3, 3–4, … without it and watch the chain grow.'],
        ] },
    ],
    takeaway: '<b>Groups that merge + "are x and y connected?"</b> → 🤝 Alliance (Union-Find).',
    transfer: [['Number of Provinces', 547, 'number-of-provinces', 'alliance'], ['Accounts Merge', 721, 'accounts-merge', 'alliance'], ['Most Stones Removed with Same Row or Column', 947, 'most-stones-removed-with-same-row-or-column', 'alliance'], ['Satisfiability of Equality Equations', 990, 'satisfiability-of-equality-equations', 'alliance']],
  },

  // ───────────────────────────── Graphs 5. Network Delay Time
  {
    id: 'network-delay', lc: 743, slug: 'network-delay-time', title: 'Network Delay Time', diff: 'Medium', w: 'gps',
    story: 'A signal starts at one computer and travels along cables that each take a different amount of time. How long until EVERY computer has heard it?',
    statement: 'Given <code>times[i] = (u, v, w)</code> (a signal takes w time to travel from node u to node v), n nodes and a start node <code>k</code>, return the minimum time for all n nodes to receive the signal, or −1 if some node never does.',
    example: 'times = [[2,1,1],[2,3,1],[3,4,1]], n = 4, k = 2  →  2',
    steps: [
      { type: 'mcq', phase: 'understand', q: 'Every node has heard the signal by time T. What is T?',
        choices: [
          ['The LARGEST of all the shortest arrival times', true, 'Each node hears the signal at its earliest arrival, and we wait for the slowest one.'],
          ['The sum of all edge weights', false, 'The signal travels down every cable at the same time, in parallel.'],
          ['The smallest arrival time', false, 'That\'s only when the FIRST node hears it.'],
        ],
        insight: 'So: find the <b>shortest time from k to every node</b>, then take the max.' },
      { type: 'mcq', phase: 'waste', q: 'Ripple (BFS) finds shortest paths. Why isn\'t plain BFS enough here?',
        choices: [
          ['Edges have different weights: a path with MORE hops can be faster', true, 'BFS counts hops. With weights, three quick cables can beat one slow cable.'],
          ['BFS can\'t handle directed graphs', false, 'It can.'],
          ['BFS is too slow', false, 'Speed isn\'t the problem. Correctness is.'],
        ],
        insight: 'A signal can lie! "Shortest" says Ripple, but "<b>weighted</b>" changes the weapon.' },
      { type: 'think', phase: 'hand', q: 'Start at A. A→B costs 4, A→C costs 1, C→B costs 2. What\'s the fastest time to B, and what strategy finds it?',
        a: 'A→C→B = 3 beats A→B = 4. Strategy: always <b>settle the closest unsettled node next</b>. C (time 1) is settled first, and from C we find B at time 3 before we ever settle B. The first time a node comes off a min-heap, its time is final.' },
      { type: 'weapon', phase: 'weapon', q: 'Pick your weapon.',
        choices: [
          ['gps', true, 'Dijkstra: a 🏆 min-heap deciding the order of a 🌊 ripple.'],
          ['ripple', false, 'Plain BFS ignores the weights.'],
          ['explorer', false, 'Exploring every path is exponential.'],
          ['questchain', false, 'Signals can loop around. There\'s no prerequisite order here.'],
        ],
        insight: 'Signal → weapon: <b>weighted edges + shortest / minimum time</b> → 🛰️ GPS (Dijkstra).' },
      { type: 'mcq', phase: 'build', q: 'We pop (d, u) from the heap, but u is already settled. What does that mean?',
        choices: [
          ['A faster route already settled u, so this entry is stale. Skip it', true, 'We may push a node several times (once per route found). The later copies are stale.'],
          ['There\'s a negative cycle', false, 'Dijkstra assumes no negative weights and doesn\'t check for them.'],
          ['Overwrite dist[u] with d', false, 'd can\'t be better than the time already settled.'],
        ] },
      { type: 'order', phase: 'build', q: 'Build the plan.',
        items: ['Build the adjacency list u → (v, w)', 'Push (0, k) onto a min-heap', 'Pop the cheapest (d, u); if u is already settled → skip', 'Settle u: dist[u] = d', 'Push (d + w, v) for every unsettled neighbor v', 'Answer = max(dist) if all n were settled, else −1'] },
      { type: 'viz', phase: 'watch', q: 'Watch the GPS settle the closest node each time. Badges show the best time known so far.', viz: 'dijkstra', input: { n: '5', edges: '1>2:4, 1>3:1, 3>2:2, 2>4:1, 3>4:5, 4>5:3', src: '1' } },
      { type: 'code', phase: 'code', q: 'Plan → code.',
        code: {
          python: `import heapq
from collections import defaultdict

class Solution:
    def networkDelayTime(self, times, n, k):
        graph = defaultdict(list)
        for u, v, w in times:
            graph[u].append((v, w))
        dist = {}
        heap = [(0, k)]
        while heap:
            d, u = heapq.heappop(heap)
            if u in dist:
                continue                 # stale entry
            dist[u] = d                  # first pop = fastest time
            for v, w in graph[u]:
                if v not in dist:
                    heapq.heappush(heap, (d + w, v))
        return max(dist.values()) if len(dist) == n else -1`,
          javascript: `// JS has no built-in heap; n ≤ 100 here, so scanning for the
// closest unsettled node (O(n²)) is simple and fast enough.
var networkDelayTime = function (times, n, k) {
  const graph = Array.from({ length: n + 1 }, () => []);
  for (const [u, v, w] of times) graph[u].push([v, w]);
  const dist = new Array(n + 1).fill(Infinity), settled = new Array(n + 1).fill(false);
  dist[k] = 0;
  for (let round = 0; round < n; round++) {
    let u = -1;
    for (let i = 1; i <= n; i++)
      if (!settled[i] && (u === -1 || dist[i] < dist[u])) u = i;
    if (dist[u] === Infinity) break;      // the rest is unreachable
    settled[u] = true;
    for (const [v, w] of graph[u]) dist[v] = Math.min(dist[v], dist[u] + w);
  }
  const ans = Math.max(...dist.slice(1));
  return ans === Infinity ? -1 : ans;
};`,
        } },
      { type: 'mcq', phase: 'edge', q: 'Why does Dijkstra break with NEGATIVE weights?',
        choices: [
          ['A node settled early could later be reached more cheaply through a negative edge', true, '"First pop = final" relies on paths only ever getting longer. For negative weights, use Bellman-Ford.'],
          ['It doesn\'t break', false, 'It can return wrong answers.'],
          ['Heaps can\'t store negative numbers', false, 'They can. The logic is the problem.'],
        ] },
    ],
    takeaway: '<b>Weighted edges + shortest / fastest</b> → 🛰️ GPS: a 🌊 ripple ordered by a 🏆 min-heap.',
    transfer: [['Path With Minimum Effort', 1631, 'path-with-minimum-effort', 'gps'], ['Path with Maximum Probability', 1514, 'path-with-maximum-probability', 'gps'], ['Swim in Rising Water', 778, 'swim-in-rising-water', 'gps'], ['Cheapest Flights Within K Stops', 787, 'cheapest-flights-within-k-stops', 'gps']],
  },

  // ───────────────────────────── Tries 1. Implement Trie
  {
    id: 'implement-trie', lc: 208, slug: 'implement-trie-prefix-tree', title: 'Implement Trie (Prefix Tree)', diff: 'Medium', w: 'wordtree',
    story: 'Build the brain of a phone keyboard\'s autocomplete. It must store words, check whether a word exists, and check whether ANY stored word starts with what you\'ve typed so far.',
    statement: 'Implement a <code>Trie</code> with <code>insert(word)</code>, <code>search(word)</code> (true if exactly that word was inserted) and <code>startsWith(prefix)</code> (true if any inserted word starts with prefix).',
    example: 'insert("apple")\nsearch("apple") → true\nsearch("app") → false\nstartsWith("app") → true\ninsert("app")\nsearch("app") → true',
    steps: [
      { type: 'mcq', phase: 'understand', q: 'After inserting only "apple", why is <code>search("app")</code> false but <code>startsWith("app")</code> true?',
        choices: [
          ['"app" is the beginning of a stored word, but it was never stored as a whole word', true, 'So the structure must remember where words END, not just which letters exist.'],
          ['It\'s a bug in the example', false, 'It\'s the key detail of the problem.'],
          ['search is case-sensitive', false, 'Everything is lowercase here.'],
        ] },
      { type: 'mcq', phase: 'brute', q: 'Fists: keep a list of words, and make startsWith scan every word. With 30,000 words and 30,000 queries?',
        choices: [
          ['Around 10⁹ character comparisons: too slow', true, 'Every query re-reads the whole dictionary.'],
          ['Fast enough', false, 'words × queries × length adds up quickly.'],
          ['A hash set solves startsWith', false, 'A hash set only answers exact words. For prefixes you\'d have to store every prefix of every word.'],
        ] },
      { type: 'think', phase: 'waste', q: '"apple", "apply", "app" and "apt" all start with "ap". The list stores "a", "p" four times. What structure would SHARE beginnings?',
        a: 'A <b>tree of letters</b>: one root, a child for each first letter, a child for each second letter, and so on. Words that start the same share a path and split where they differ. Checking a prefix = walking down len(prefix) steps, no matter how many words are stored.' },
      { type: 'weapon', phase: 'weapon', q: 'Pick your weapon.',
        choices: [
          ['wordtree', true, 'A trie: letters as branches, plus an "end" flag on the nodes where words finish.'],
          ['radar', false, 'Exact lookups yes, prefixes no (unless you store every prefix and waste memory).'],
          ['sniper', false, 'Binary search over a sorted word list can find prefixes, but every insert costs O(n). The trie is built for this.'],
          ['stack', false, 'There\'s no nesting here.'],
        ],
        insight: 'Signal → weapon: <b>prefix / starts with / autocomplete</b> → 🌳 Word Tree.' },
      { type: 'order', phase: 'build', q: 'Build the plan.',
        items: ['A node = children (letter → node) + an end flag; start with an empty root', 'insert: for each letter, go to that child (create it if missing)', 'insert: after the last letter, set end = true', 'search / startsWith: walk the letters; a missing child → false', 'search also needs end == true at the last node; startsWith doesn\'t'] },
      { type: 'viz', phase: 'watch', q: 'Watch the words share branches. ★ marks where a whole word ends.', viz: 'trie', input: { words: 'apple, app, apt, bat, bath', query: 'ap' } },
      { type: 'code', phase: 'code', q: 'Plan → code.',
        code: {
          python: `class Trie:
    def __init__(self):
        self.root = {}                    # letter -> child; '$' marks a word end

    def insert(self, word):
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})
        node['$'] = True

    def _walk(self, s):
        node = self.root
        for ch in s:
            if ch not in node:
                return None
            node = node[ch]
        return node

    def search(self, word):
        node = self._walk(word)
        return node is not None and '$' in node

    def startsWith(self, prefix):
        return self._walk(prefix) is not None`,
          javascript: `class Trie {
  constructor() { this.root = {}; }      // letter -> child; '$' marks a word end

  insert(word) {
    let node = this.root;
    for (const ch of word) node = node[ch] ??= {};
    node.$ = true;
  }

  walk(s) {
    let node = this.root;
    for (const ch of s) {
      node = node[ch];
      if (!node) return null;
    }
    return node;
  }

  search(word) { const n = this.walk(word); return !!n && !!n.$; }
  startsWith(prefix) { return this.walk(prefix) !== null; }
}`,
        } },
      { type: 'mcq', phase: 'edge', q: 'How long does insert or search take for a word of length L?',
        choices: [
          ['O(L): one step per letter, no matter how many words are stored', true, 'That\'s the trie\'s superpower.'],
          ['O(n · L)', false, 'We never look at the other words.'],
          ['O(log n)', false, 'Words are never compared with each other.'],
        ] },
    ],
    takeaway: '<b>Many words + prefix questions</b> → 🌳 Word Tree: words that start the same share the same path.',
    transfer: [['Design Add and Search Words', 211, 'design-add-and-search-words-data-structure', 'wordtree'], ['Replace Words', 648, 'replace-words', 'wordtree'], ['Search Suggestions System', 1268, 'search-suggestions-system', 'wordtree'], ['Longest Word in Dictionary', 720, 'longest-word-in-dictionary', 'wordtree']],
  },

  // ───────────────────────────── Tries 2. Design Add and Search Words
  {
    id: 'add-search-words', lc: 211, slug: 'design-add-and-search-words-data-structure', title: 'Design Add and Search Words', diff: 'Medium', w: 'wordtree',
    story: 'The same word brain, but now users can type "." as a joker that matches ANY single letter: "b.d" should match "bad", "bed" and "bid".',
    statement: 'Design a <code>WordDictionary</code> with <code>addWord(word)</code> and <code>search(word)</code>, where the search word may contain dots <code>\'.\'</code> that match any one letter.',
    example: 'addWord("bad"); addWord("dad"); addWord("mad")\nsearch("pad") → false\nsearch("bad") → true\nsearch(".ad") → true\nsearch("b..") → true',
    steps: [
      { type: 'mcq', phase: 'understand', q: 'Does <code>"b."</code> match the stored word "bad"?',
        choices: [
          ['No: "." matches exactly ONE letter, so the lengths must be equal', true, '"b." has 2 characters and "bad" has 3.'],
          ['Yes', false, '"." stands for exactly one letter, not "any number of letters".'],
          ['Only with startsWith', false, 'search wants whole words only.'],
        ] },
      { type: 'think', phase: 'hand', q: 'The trie holds bad, dad and mad. Walk <code>".ad"</code> by hand. What does the "." make you do at the root?',
        a: 'At the root, "." could be b, d or m, so you <b>try all three branches</b>. Each branch then continues normally with "a", then "d", and checks the end flag. If ANY branch succeeds, the answer is true.' },
      { type: 'mcq', phase: 'waste', q: 'Could a hash set of words handle the jokers?',
        choices: [
          ['Only by trying all 26 letters for every dot: up to 26ᵏ lookups', true, 'For two dots that\'s 676 lookups per search. The trie only explores branches that actually exist.'],
          ['Yes, easily', false, 'A hash needs the exact word, so you\'d have to generate every replacement.'],
          ['Yes, by sorting the set', false, 'Hash sets have no order.'],
        ] },
      { type: 'weapon', phase: 'weapon', q: 'Which weapons work together here? (More than one is right!)',
        choices: [
          ['wordtree', true, 'The 🌳 trie stores the words…'],
          ['explorer', true, '…and 🧭 DFS / backtracking explores every branch a "." opens.'],
          ['radar', false, 'A hash set can\'t handle jokers without generating every variant.'],
          ['sniper', false, 'Nothing is sorted.'],
        ],
        insight: 'Weapons combine! <b>Word Tree to store + Explorer to follow the jokers.</b>' },
      { type: 'order', phase: 'build', q: 'Build the search.',
        items: ['addWord: a normal trie insert', 'search: dfs(node, i), where i = position in the word', 'If i == len(word) → return node.end', 'If word[i] == "." → true if dfs(child, i + 1) succeeds for ANY child', 'Otherwise go to child word[i] if it exists, else return false'] },
      { type: 'viz', phase: 'watch', q: 'Watch the joker branch out. Try the queries <code>b..</code> and <code>..d</code> too.', viz: 'trie', input: { words: 'bad, dad, mad, bed, bid', query: '.ad' } },
      { type: 'code', phase: 'code', q: 'Plan → code.',
        code: {
          python: `class WordDictionary:
    def __init__(self):
        self.root = {}                    # letter -> child; '$' marks a word end

    def addWord(self, word):
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})
        node['$'] = True

    def search(self, word):
        def dfs(node, i):
            if i == len(word):
                return '$' in node
            ch = word[i]
            if ch == '.':                 # joker: try every branch
                return any(dfs(child, i + 1)
                           for key, child in node.items() if key != '$')
            return ch in node and dfs(node[ch], i + 1)
        return dfs(self.root, 0)`,
          javascript: `class WordDictionary {
  constructor() { this.root = {}; }      // letter -> child; '$' marks a word end

  addWord(word) {
    let node = this.root;
    for (const ch of word) node = node[ch] ??= {};
    node.$ = true;
  }

  search(word) {
    const dfs = (node, i) => {
      if (i === word.length) return !!node.$;
      const ch = word[i];
      if (ch === '.')                      // joker: try every branch
        return Object.keys(node).some((k) => k !== '$' && dfs(node[k], i + 1));
      return !!node[ch] && dfs(node[ch], i + 1);
    };
    return dfs(this.root, 0);
  }
}`,
        } },
      { type: 'mcq', phase: 'edge', q: 'What\'s the worst case for a search like <code>"..."</code>?',
        choices: [
          ['It may visit every node down to depth 3, because each dot multiplies the branches', true, 'Up to 26 branches per dot. The real problem keeps the number of dots small so this stays fast.'],
          ['Always O(L)', false, 'Only without dots.'],
          ['O(1)', false, 'It still has to walk the tree.'],
        ] },
    ],
    takeaway: '<b>Prefix structure + jokers</b> → a 🌳 Word Tree walked by a 🧭 Explorer.',
    transfer: [['Word Search II', 212, 'word-search-ii', 'wordtree'], ['Implement Magic Dictionary', 676, 'implement-magic-dictionary', 'wordtree'], ['Replace Words', 648, 'replace-words', 'wordtree'], ['Word Break', 139, 'word-break', 'savepoint']],
  },

  // ───────────────────────────── Intervals 1. Merge Intervals
  {
    id: 'merge-intervals', lc: 56, slug: 'merge-intervals', title: 'Merge Intervals', diff: 'Medium', w: 'timeline',
    story: 'Your calendar is a mess of overlapping bookings. Squash every overlapping group into one block so you can see when you\'re actually busy.',
    statement: 'Given <code>intervals[i] = [start, end]</code>, merge all overlapping intervals and return the non-overlapping intervals that cover everything in the input.',
    example: '[[1,3],[2,6],[8,10],[15,18]]  →  [[1,6],[8,10],[15,18]]',
    steps: [
      { type: 'mcq', phase: 'understand', q: 'Do <code>[1,4]</code> and <code>[4,5]</code> overlap in this problem?',
        choices: [
          ['Yes: they touch at 4, so they merge into [1,5]', true, 'Here, touching counts as overlapping.'],
          ['No', false, 'In LeetCode 56, [1,4] and [4,5] are considered overlapping.'],
          ['Only if they are sorted', false, 'Order doesn\'t change whether two ranges touch.'],
        ],
        insight: 'Interval bugs live at the boundaries (≤ vs <). Pin the rule down FIRST.' },
      { type: 'think', phase: 'hand', q: 'Merge <code>[[8,10],[1,3],[15,18],[2,6]]</code> by hand. What did you do FIRST?',
        a: 'You probably <b>lined them up by start time</b>: [1,3], [2,6], [8,10], [15,18]. After that you only compared each one with the block you were building: [2,6] overlaps [1,3] → [1,6]; [8,10] starts after 6 → a new block.' },
      { type: 'mcq', phase: 'brute', q: 'Fists: compare every pair, merge, and repeat until nothing changes. Cost?',
        choices: [
          ['O(n²) per pass, and possibly many passes', true, 'Slow, and fiddly to write correctly.'],
          ['O(n)', false, 'Comparing every pair is already n².'],
          ['O(log n)', false, 'No.'],
        ] },
      { type: 'mcq', phase: 'waste', q: 'After sorting by start, can an interval overlap a block from BEFORE the current one?',
        choices: [
          ['No: it can only overlap the most recent block', true, 'Earlier blocks ended even sooner, and starts only grow. One comparison per interval is enough.'],
          ['Yes, any block', false, 'Starts only increase, so earlier blocks are already behind us.'],
          ['Only if they are equal', false, 'No.'],
        ] },
      { type: 'weapon', phase: 'weapon', q: 'Pick your weapon.',
        choices: [
          ['timeline', true, 'Sort by start, then sweep once.'],
          ['knife', false, 'Close: the sweep IS a greedy idea. But the key move is SORTING into a timeline first, and that\'s the 📅 Timeline playbook.'],
          ['sniper', false, 'We have to touch every interval anyway.'],
          ['leaderboard', false, 'A heap helps with "how many at once" (meeting rooms), not with merging.'],
        ],
        insight: 'Signal → weapon: <b>[start, end] ranges + overlap</b> → 📅 Timeline.' },
      { type: 'order', phase: 'build', q: 'Build the plan.',
        items: ['Sort intervals by start', 'out = []', 'For each interval [s, e] in order', 'If out isn\'t empty and s ≤ out[-1].end → overlap → out[-1].end = max(out[-1].end, e)', 'Else → no overlap → append [s, e]'] },
      { type: 'viz', phase: 'watch', q: 'Watch the messy pile become a clean timeline.', viz: 'merge', input: { intervals: '1-3, 8-10, 2-6, 15-18, 17-20, 4-5' } },
      { type: 'code', phase: 'code', q: 'Plan → code.',
        code: {
          python: `class Solution:
    def merge(self, intervals):
        intervals.sort(key=lambda x: x[0])
        out = []
        for s, e in intervals:
            if out and s <= out[-1][1]:
                out[-1][1] = max(out[-1][1], e)
            else:
                out.append([s, e])
        return out`,
          javascript: `var merge = function (intervals) {
  intervals.sort((a, b) => a[0] - b[0]);
  const out = [];
  for (const [s, e] of intervals) {
    const last = out[out.length - 1];
    if (last && s <= last[1]) last[1] = Math.max(last[1], e);
    else out.push([s, e]);
  }
  return out;
};`,
        } },
      { type: 'mcq', phase: 'edge', q: '<code>[[1,10],[2,3]]</code>: why <code>max(end, e)</code> and not just <code>e</code>?',
        choices: [
          ['[2,3] sits inside [1,10]; using e would shrink the block to [1,3]', true, 'Always test "one interval completely inside another".'],
          ['It doesn\'t matter', false, 'It does: you\'d return [1,3] instead of [1,10].'],
          ['To keep it sorted', false, 'Sorting is about starts, not this.'],
        ] },
    ],
    takeaway: '<b>Intervals</b> → 📅 sort by start; after that, only neighbors can overlap.',
    transfer: [['Insert Interval', 57, 'insert-interval', 'timeline'], ['Interval List Intersections', 986, 'interval-list-intersections', 'timeline'], ['Remove Covered Intervals', 1288, 'remove-covered-intervals', 'timeline'], ['Summary Ranges', 228, 'summary-ranges', 'timeline']],
  },

  // ───────────────────────────── Intervals 2. Insert Interval
  {
    id: 'insert-interval', lc: 57, slug: 'insert-interval', title: 'Insert Interval', diff: 'Medium', w: 'timeline',
    story: 'Your calendar is already clean and sorted. A new meeting arrives. Slot it in, merging it with anything it overlaps.',
    statement: 'Given non-overlapping intervals sorted by start and a <code>newInterval</code>, insert it so the list stays sorted and non-overlapping (merge where needed).',
    example: 'intervals = [[1,2],[3,5],[6,7],[8,10],[12,16]], newInterval = [4,8]\n→ [[1,2],[3,10],[12,16]]',
    steps: [
      { type: 'mcq', phase: 'understand', q: 'What\'s already TRUE about this input that wasn\'t true in Merge Intervals?',
        choices: [
          ['It\'s already sorted and non-overlapping', true, 'A gift! We may not need to sort at all.'],
          ['There are no duplicates', false, 'Not the important part.'],
          ['The intervals are short', false, 'Length doesn\'t matter.'],
        ],
        insight: 'Always ask: <b>what does the input already guarantee?</b> Every guarantee is a shortcut.' },
      { type: 'think', phase: 'hand', q: 'Insert <code>[4,8]</code> into [1,2], [3,5], [6,7], [8,10], [12,16]. Sort the existing intervals into three groups.',
        a: '<b>Left</b> (ends before 4): [1,2]. <b>Overlapping</b> [4,8]: [3,5], [6,7], [8,10], which merge with it into [3,10]. <b>Right</b> (starts after 8): [12,16]. Three phases, one sweep.' },
      { type: 'mcq', phase: 'brute', q: 'Easy way: append newInterval and run Merge Intervals. Cost?',
        choices: [
          ['O(n log n), because of the sort', true, 'It works! But the input is already sorted, so sorting again wastes that gift.'],
          ['O(n)', false, 'Sorting costs n log n.'],
          ['O(n²)', false, 'Merge Intervals is n log n.'],
        ] },
      { type: 'weapon', phase: 'weapon', q: 'Pick your weapon.',
        choices: [
          ['timeline', true, 'One left-to-right sweep in three phases, with no sorting needed.'],
          ['sniper', false, 'Binary search can find the spot in O(log n), but we still copy O(n) intervals, so it doesn\'t really help.'],
          ['pincer', false, 'No pair to squeeze.'],
          ['stack', false, 'Nothing is nested.'],
        ],
        insight: 'Signal → weapon: <b>sorted intervals + one new interval</b> → 📅 Timeline sweep.' },
      { type: 'order', phase: 'build', q: 'Build the plan.',
        items: ['Phase 1: copy every interval that ends BEFORE new starts', 'Phase 2: while an interval starts ≤ new\'s end → new = [min of starts, max of ends]', 'Add the (possibly grown) new interval', 'Phase 3: copy every interval that\'s left', 'Return the result'] },
      { type: 'viz', phase: 'watch', q: 'Watch the new interval (gold) swallow everything it touches.', viz: 'insert', input: { intervals: '1-2, 3-5, 6-7, 8-10, 12-16', new: '4-8' } },
      { type: 'code', phase: 'code', q: 'Plan → code.',
        code: {
          python: `class Solution:
    def insert(self, intervals, newInterval):
        out, i, n = [], 0, len(intervals)
        s, e = newInterval
        while i < n and intervals[i][1] < s:      # left of new
            out.append(intervals[i])
            i += 1
        while i < n and intervals[i][0] <= e:     # overlaps new
            s = min(s, intervals[i][0])
            e = max(e, intervals[i][1])
            i += 1
        out.append([s, e])
        out.extend(intervals[i:])                 # right of new
        return out`,
          javascript: `var insert = function (intervals, newInterval) {
  const out = [];
  let i = 0, [s, e] = newInterval;
  while (i < intervals.length && intervals[i][1] < s) out.push(intervals[i++]); // left
  while (i < intervals.length && intervals[i][0] <= e) {                        // overlap
    s = Math.min(s, intervals[i][0]);
    e = Math.max(e, intervals[i][1]);
    i++;
  }
  out.push([s, e]);
  return out.concat(intervals.slice(i));                                         // right
};`,
        } },
      { type: 'mcq', phase: 'edge', q: '<code>intervals = []</code>, <code>newInterval = [5,7]</code>?',
        choices: [
          ['[[5,7]]', true, 'Both loops are skipped and we add the new interval.'],
          ['[]', false, 'The new interval must be in the result.'],
          ['An error', false, 'Our loops handle an empty list naturally.'],
        ] },
    ],
    takeaway: 'Input already sorted? <b>Use it</b>: one 📅 sweep with left / overlap / right phases, O(n).',
    transfer: [['Merge Intervals', 56, 'merge-intervals', 'timeline'], ['My Calendar I', 729, 'my-calendar-i', 'timeline'], ['Data Stream as Disjoint Intervals', 352, 'data-stream-as-disjoint-intervals', 'timeline'], ['Non-overlapping Intervals', 435, 'non-overlapping-intervals', 'timeline']],
  },

  // ───────────────────────────── Intervals 3. Non-overlapping Intervals
  {
    id: 'non-overlapping', lc: 435, slug: 'non-overlapping-intervals', title: 'Non-overlapping Intervals', diff: 'Medium', w: 'timeline',
    story: 'Too many meetings clash. Cancel the FEWEST meetings so that none of the remaining ones overlap.',
    statement: 'Given <code>intervals</code>, return the minimum number of intervals to remove so the rest don\'t overlap. Intervals that only touch (like [1,2] and [2,3]) do NOT overlap.',
    example: '[[1,2],[2,3],[3,4],[1,3]]  →  1   (remove [1,3])',
    steps: [
      { type: 'mcq', phase: 'understand', q: 'Do <code>[1,2]</code> and <code>[2,3]</code> overlap in THIS problem?',
        choices: [
          ['No: here touching is allowed', true, 'The opposite of Merge Intervals! Re-check the boundary rule on every interval problem.'],
          ['Yes', false, 'Read the statement: intervals that only touch are fine here.'],
          ['It depends on the order', false, 'Order doesn\'t matter.'],
        ] },
      { type: 'think', phase: 'hand', q: 'Flip the question: removing the fewest = keeping the MOST. To fit the most meetings into one day, which meeting do you pick first?',
        a: 'The one that <b>ends earliest</b>. It leaves the most room for everything after it. Then pick the next meeting that starts after it ends (again the earliest-ending one), and so on.' },
      { type: 'mcq', phase: 'brute', q: 'Fists: try every subset of meetings to keep. Cost?',
        choices: [
          ['O(2ⁿ)', true, '30 meetings = a billion subsets.'],
          ['O(n²)', false, 'Subsets are exponential.'],
          ['O(n)', false, 'No.'],
        ] },
      { type: 'mcq', phase: 'waste', q: 'Tempting idea: always keep the meeting that STARTS earliest. Does it work?',
        choices: [
          ['No: [1,100] starts first but blocks [2,3], [4,5], [6,7]…', true, 'The earliest start can be a huge meeting. The earliest END is the safe greedy choice.'],
          ['Yes, it works too', false, 'Try [[1,100],[2,3],[4,5]].'],
          ['It\'s the same as earliest end', false, 'Not the same at all.'],
        ],
        insight: 'Before trusting a greedy rule, <b>hunt for a counter-example</b>. Sort by the thing that leaves the most room.' },
      { type: 'weapon', phase: 'weapon', q: 'Pick your weapon.',
        choices: [
          ['timeline', true, 'Sort by END, sweep, keep whatever fits.'],
          ['savepoint', false, 'DP works (like weighted scheduling) but costs O(n²). The greedy sweep is provably optimal here.'],
          ['leaderboard', false, 'No need to keep a running top-k.'],
          ['ripple', false, 'This isn\'t a graph.'],
        ],
        insight: 'Signal → weapon: <b>keep the most / remove the fewest intervals</b> → 📅 Timeline sorted by END.' },
      { type: 'order', phase: 'build', q: 'Build the plan.',
        items: ['Sort intervals by END time', 'kept = 0, last_end = −∞', 'For each [s, e]: if s ≥ last_end → keep it: kept += 1, last_end = e', 'Otherwise it clashes → it\'s one of the removed ones', 'Answer = n − kept'] },
      { type: 'viz', phase: 'watch', q: 'Watch the earliest-ending meetings win. The gold line marks the end of the last kept meeting.', viz: 'erase', input: { intervals: '1-5, 2-3, 3-4, 4-6, 5-7, 1-2' } },
      { type: 'code', phase: 'code', q: 'Plan → code.',
        code: {
          python: `class Solution:
    def eraseOverlapIntervals(self, intervals):
        intervals.sort(key=lambda x: x[1])       # earliest END first
        kept, last_end = 0, float('-inf')
        for s, e in intervals:
            if s >= last_end:                    # fits after the last kept one
                kept += 1
                last_end = e
        return len(intervals) - kept`,
          javascript: `var eraseOverlapIntervals = function (intervals) {
  intervals.sort((a, b) => a[1] - b[1]);         // earliest END first
  let kept = 0, lastEnd = -Infinity;
  for (const [s, e] of intervals)
    if (s >= lastEnd) { kept++; lastEnd = e; }   // fits after the last kept one
  return intervals.length - kept;
};`,
        } },
      { type: 'mcq', phase: 'edge', q: 'Why is it safe to ALWAYS keep the earliest-ending meeting?',
        choices: [
          ['Any best plan can swap its first meeting for this one without creating a clash', true, 'This "exchange argument" is how you prove a greedy choice before trusting it.'],
          ['Because it\'s the shortest', false, 'Earliest-ending isn\'t necessarily the shortest.'],
          ['It isn\'t always safe', false, 'For this problem it\'s provably optimal.'],
        ] },
    ],
    takeaway: '<b>Keep the most / remove the fewest intervals</b> → 📅 sort by END and greedily keep whatever fits.',
    transfer: [['Minimum Number of Arrows to Burst Balloons', 452, 'minimum-number-of-arrows-to-burst-balloons', 'timeline'], ['Maximum Length of Pair Chain', 646, 'maximum-length-of-pair-chain', 'timeline'], ['Car Pooling', 1094, 'car-pooling', 'timeline'], ['Merge Intervals', 56, 'merge-intervals', 'timeline']],
  },
);
DQ.M = Object.fromEntries(DQ.MISSIONS.map((m) => [m.id, m]));

// How the Missions page groups the campaign.
DQ.TOPICS = [
  ['🧮', 'Arrays & Hashing', ['two-sum', 'two-sum-ii', 'stock', 'longest-substring', 'subarray-sum-k']],
  ['🥞', 'Stacks', ['valid-parentheses', 'daily-temps']],
  ['🎯', 'Binary Search', ['koko']],
  ['🐇', 'Linked Lists', ['cycle']],
  ['🏆', 'Heaps', ['kth-largest', 'last-stone', 'top-k-frequent', 'k-closest', 'median-stream']],
  ['💾', 'Dynamic Programming', ['climbing-stairs', 'house-robber']],
  ['🧭', 'Backtracking', ['subsets']],
  ['🌲', 'Trees', ['max-depth', 'invert-tree', 'level-order', 'validate-bst', 'tree-diameter']],
  ['🕸️', 'Graphs', ['islands', 'clone-graph', 'rotting-oranges', 'course-schedule', 'redundant-connection', 'network-delay']],
  ['🌳', 'Tries', ['implement-trie', 'add-search-words']],
  ['📅', 'Intervals', ['merge-intervals', 'insert-interval', 'non-overlapping']],
];
