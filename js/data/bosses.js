// Boss Fights: original problems with no topic label. The learner plans, codes and gets judged.
// w = weapons that crack it (first one is the main one). hints go from a nudge to nearly the whole plan.
// gen() cases are large and catch slow solutions; their answer comes from the reference JS solution.
(function () {
  const rnd = (seed) => () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  const ints = (n, lo, hi, seed) => { const r = rnd(seed); return Array.from({ length: n }, () => lo + Math.floor(r() * (hi - lo + 1))); };
  const t = (args, want) => ({ args, want });

  DQ.BOSSES = [
    { id: 'lanterns', emoji: '🏮', title: 'The Lantern Street', diff: 'Medium', w: ['scope'], params: ['lamps', 'k'],
      statement: 'A long street has lanterns in a row. <code>lamps[i]</code> is 1 if lantern i is lit and 0 if it is out. You carry <code>k</code> matches, and each match relights one lantern. Return the length of the longest unbroken lit stretch you can create.',
      examples: ['lamps = [1,0,1,1,0,1], k = 1  →  4   (relight either dark lantern)'], limits: ['1 ≤ lamps.length ≤ 200,000', '0 ≤ k ≤ lamps.length'],
      hints: ['You never have to choose which lanterns to light. Describe a <b>stretch</b> instead: what makes a stretch possible with k matches?', 'A stretch works when it contains at most k zeros. Checking every stretch from scratch recounts the same zeros again and again.', 'Extend the right end one lantern at a time. When there are too many zeros, what is the smallest fix?', 'Keep left, right and a count of zeros. Add lamps[right]. While zeros > k, drop lamps[left] and move left. The best answer is the largest right − left + 1.'],
      why: 'The question says "relight", but it is really asking for the <b>longest contiguous stretch with at most k zeros</b>. Rewording it that way is the whole battle.',
      code: { python: `def longest_lit(lamps, k):
    left = zeros = best = 0
    for right, lamp in enumerate(lamps):
        zeros += lamp == 0
        while zeros > k:
            zeros -= lamps[left] == 0
            left += 1
        best = max(best, right - left + 1)
    return best`, javascript: `function longest_lit(lamps, k) {
  let left = 0, zeros = 0, best = 0;
  for (let right = 0; right < lamps.length; right++) {
    if (lamps[right] === 0) zeros++;
    while (zeros > k) if (lamps[left++] === 0) zeros--;
    best = Math.max(best, right - left + 1);
  }
  return best;
}` },
      spec: { fn: 'longest_lit', cases: [t([[1, 0, 1, 1, 0, 1], 1], 4), t([[0, 0, 0], 0], 0), t([[1, 1, 1], 0], 3), t([[0, 0, 1], 3], 3), t([[0, 1, 0, 1, 0], 2], 4), { gen: () => [ints(200000, 0, 1, 7), 60000] }] } },

    { id: 'piggy', emoji: '🐷', title: 'The Piggy Bank Mystery', diff: 'Medium', w: ['ammo', 'radar'], params: ['moves'],
      statement: 'A piggy bank logs every deposit (positive) and withdrawal (negative) in <code>moves</code>. Count the runs of one or more back-to-back moves after which the bank holds exactly what it held before the run began.',
      examples: ['moves = [5,-5,3,-3]  →  3   (the first two, the last two, and all four)'], limits: ['1 ≤ moves.length ≤ 200,000', '−1000 ≤ moves[i] ≤ 1000'],
      hints: ['Write the balance after every move, starting from 0. What do you see at the start and end of a good run?', 'A good run starts and ends at the <b>same balance</b>. You no longer need to add up any runs.', 'At each move, the question is "how many times have I seen this balance before?"', 'Keep a map balance → times seen, starting with {0: 1}. For each move: update the balance, add seen[balance] to the count, then record the balance.'],
      why: 'A run that changes nothing sums to zero, which means <b>two equal running totals</b>. Negative moves rule out a sliding window.',
      code: { python: `def quiet_runs(moves):
    seen = {0: 1}
    balance = count = 0
    for m in moves:
        balance += m
        count += seen.get(balance, 0)
        seen[balance] = seen.get(balance, 0) + 1
    return count`, javascript: `function quiet_runs(moves) {
  const seen = new Map([[0, 1]]);
  let balance = 0, count = 0;
  for (const m of moves) {
    balance += m;
    count += seen.get(balance) || 0;
    seen.set(balance, (seen.get(balance) || 0) + 1);
  }
  return count;
}` },
      spec: { fn: 'quiet_runs', cases: [t([[5, -5, 3, -3]], 3), t([[1, 2, 3]], 0), t([[0]], 1), t([[0, 0, 0]], 6), t([[2, -1, -1, 4]], 1), { gen: () => [ints(200000, -5, 5, 11)] }] } },

    { id: 'printers', emoji: '🖨️', title: 'The Midnight Print Run', diff: 'Medium', w: ['sniper'], params: ['speeds', 'pages'],
      statement: 'Printer i takes <code>speeds[i]</code> seconds per page. All printers run at the same time, and an unfinished page does not count. Return the fewest whole seconds needed to print <code>pages</code> pages in total.',
      examples: ['speeds = [2,3], pages = 5  →  6   (3 pages + 2 pages)'], limits: ['1 ≤ speeds.length ≤ 10,000', '1 ≤ speeds[i] ≤ 1,000,000', '1 ≤ pages ≤ 1,000,000'],
      hints: ['Turn it around. If I <b>gave</b> you a number of seconds, could you say how many pages get printed?', 'Pages printed in s seconds = sum of floor(s / speed). If s seconds is enough, is s + 1 enough?', 'The seconds form a line: no, no, no, yes, yes, yes. You want the first yes, and the line can be a trillion long.', 'lo = 1, hi = min(speeds) × pages. Look at the middle: enough pages → hi = mid, otherwise lo = mid + 1. In JavaScript use Math.floor, not >>, because the numbers pass 32 bits.'],
      why: 'Nothing here is sorted, but the <b>answers</b> are: once a time works, every longer time works too.',
      code: { python: `def print_time(speeds, pages):
    lo, hi = 1, min(speeds) * pages
    while lo < hi:
        mid = (lo + hi) // 2
        if sum(mid // s for s in speeds) >= pages:
            hi = mid
        else:
            lo = mid + 1
    return lo`, javascript: `function print_time(speeds, pages) {
  let lo = 1, hi = speeds.reduce((a, b) => Math.min(a, b)) * pages;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    let made = 0;
    for (const s of speeds) made += Math.floor(mid / s);
    if (made >= pages) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}` },
      spec: { fn: 'print_time', cases: [t([[2, 3], 5], 6), t([[5], 3], 15), t([[1, 1, 1], 4], 2), t([[7, 9], 1], 7), t([[1000000], 1000000], 1000000000000), { gen: () => [ints(10000, 900000, 1000000, 5), 1000000] }] } },

    { id: 'rooftops', emoji: '🏙️', title: 'The Rooftop Watchers', diff: 'Medium', w: ['bouncer'], params: ['heights'],
      statement: 'Buildings stand in a row. A watcher on each roof looks right and counts buildings one by one, stopping after counting the first that is <b>as tall or taller</b> than their own. If none is, they count to the end of the row. Return every watcher\'s count.',
      examples: ['heights = [5,2,3,5,1]  →  [3,1,1,1,0]'], limits: ['1 ≤ heights.length ≤ 200,000', '1 ≤ heights[i] ≤ 1,000,000,000'],
      hints: ['For each building, one position decides everything. Which one?', 'You need the next building that is as tall or taller. Scanning right from every roof looks at the same buildings many times.', 'Think about watchers who are still waiting. When a tall building appears, which of them are finished?', 'Keep a stack of waiting positions. At building i, while the top is ≤ heights[i], pop j and set ans[j] = i − j. Whoever is left at the end gets n − 1 − j.'],
      why: 'It is "next greater" with two twists: <b>equal heights also stop the view</b> (so use ≤), and watchers who are never blocked still need an answer.',
      code: { python: `def roof_counts(heights):
    n = len(heights)
    ans = [n - 1 - i for i in range(n)]   # nobody blocks the view
    waiting = []
    for i, h in enumerate(heights):
        while waiting and heights[waiting[-1]] <= h:
            j = waiting.pop()
            ans[j] = i - j
        waiting.append(i)
    return ans`, javascript: `function roof_counts(heights) {
  const n = heights.length, waiting = [];
  const ans = heights.map((_, i) => n - 1 - i);   // nobody blocks the view
  for (let i = 0; i < n; i++) {
    while (waiting.length && heights[waiting[waiting.length - 1]] <= heights[i]) {
      const j = waiting.pop();
      ans[j] = i - j;
    }
    waiting.push(i);
  }
  return ans;
}` },
      spec: { fn: 'roof_counts', cases: [t([[5, 2, 3, 5, 1]], [3, 1, 1, 1, 0]), t([[1]], [0]), t([[3, 3, 3]], [1, 1, 0]), t([[4, 3, 2, 1]], [3, 2, 1, 0]), t([[1, 2, 3]], [1, 1, 0]), { gen: () => [Array.from({ length: 200000 }, (_, i) => 1000000 - i)] }] } },

    { id: 'trail', emoji: '🥾', title: 'The Hungry Hiker', diff: 'Medium', w: ['savepoint'], params: ['energy'],
      statement: 'Each stop on a trail changes your energy by <code>energy[i]</code>, which may be negative. You may skip a stop, but <b>never two stops in a row</b>. Return the highest total energy you can finish with.',
      examples: ['energy = [4,-2,-3,5]  →  7   (take 4, take -2, skip -3, take 5)'], limits: ['1 ≤ energy.length ≤ 200,000', '−1000 ≤ energy[i] ≤ 1000'],
      hints: ['"Skip every negative stop" is tempting. Try it on [-1, -2, -3].', 'A choice now limits the next choice, so greedy is risky. What is the one fact about the past that matters at stop i?', 'Only this matters: did I take the previous stop, or skip it? Keep the best total for each case.', 'take = max(old take, old skip) + energy[i]. skip = old take, because the previous stop must have been taken. Start with take = 0 and skip = −infinity. The answer is the larger one.'],
      why: 'It looks like House Robber turned upside down. The trick is choosing a <b>state</b> that remembers whether you just skipped.',
      code: { python: `def best_energy(energy):
    take, skip = 0, float('-inf')     # best total if the last stop was taken / skipped
    for e in energy:
        take, skip = max(take, skip) + e, take
    return max(take, skip)`, javascript: `function best_energy(energy) {
  let take = 0, skip = -Infinity;     // best total if the last stop was taken / skipped
  for (const e of energy) [take, skip] = [Math.max(take, skip) + e, take];
  return Math.max(take, skip);
}` },
      spec: { fn: 'best_energy', cases: [t([[4, -2, -3, 5]], 7), t([[-1, -2, -3]], -2), t([[-5]], 0), t([[1, 2, 3]], 6), t([[-1, -1, -1, -1]], -2), { gen: () => [ints(200000, -1000, 1000, 3)] }] } },

    { id: 'firebreak', emoji: '🔥', title: 'Outrun the Fire', diff: 'Hard', w: ['ripple'], params: ['forest'],
      statement: 'A forest is a list of strings: <code>S</code> you, <code>E</code> the exit, <code>F</code> fire, <code>#</code> rock, <code>.</code> open ground. Each minute you move one cell up, down, left or right, and every fire spreads to its open neighbors, including E. Rock stops both. You must reach each cell <b>strictly before</b> the fire does. Return the fewest minutes to reach E, or −1.',
      examples: ['forest = ["S..E",\n          "....",\n          "F..."]  →  3', 'forest = ["S.E",\n          "..F"]  →  -1   (the fire reaches E first)'], limits: ['1 ≤ rows, columns ≤ 300', 'Exactly one S and one E; any number of F, including none'],
      hints: ['Two things move at once. Can you work out one of them completely before thinking about the other?', 'The fire ignores you. So first compute the minute it reaches every cell.', 'All fires start together, so they share one queue. Then you make a second journey through the grid.', 'BFS 1: start from every F and store fire[r][c]. BFS 2: start from S and step into a cell only if your arrival minute < fire[r][c]. The first time you reach E is the answer.'],
      why: '<b>Two ripples, one after the other.</b> The problem gets easy once you see that the fire does not depend on you.',
      code: { python: `def escape(forest):
    from collections import deque
    R, C = len(forest), len(forest[0])
    def spread(starts, limit=None):
        dist = [[float('inf')] * C for _ in range(R)]
        q = deque(starts)
        for r, c in starts:
            dist[r][c] = 0
        while q:
            r, c = q.popleft()
            for x, y in ((r+1, c), (r-1, c), (r, c+1), (r, c-1)):
                if 0 <= x < R and 0 <= y < C and forest[x][y] != '#' and dist[x][y] == float('inf'):
                    d = dist[r][c] + 1
                    if limit is None or d < limit[x][y]:
                        dist[x][y] = d
                        q.append((x, y))
        return dist
    find = lambda ch: [(r, c) for r in range(R) for c in range(C) if forest[r][c] == ch]
    fire = spread(find('F'))
    you = spread(find('S'), fire)
    r, c = find('E')[0]
    return you[r][c] if you[r][c] != float('inf') else -1`, javascript: `function escape(forest) {
  const R = forest.length, C = forest[0].length;
  const find = (ch) => { const out = []; for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (forest[r][c] === ch) out.push([r, c]); return out; };
  const spread = (starts, limit) => {
    const dist = Array.from({ length: R }, () => new Array(C).fill(Infinity));
    const q = starts.slice();
    for (const [r, c] of starts) dist[r][c] = 0;
    for (let h = 0; h < q.length; h++) {
      const [r, c] = q[h], d = dist[r][c] + 1;
      for (const [x, y] of [[r+1, c], [r-1, c], [r, c+1], [r, c-1]])
        if (x >= 0 && x < R && y >= 0 && y < C && forest[x][y] !== '#' && dist[x][y] === Infinity && (!limit || d < limit[x][y])) {
          dist[x][y] = d;
          q.push([x, y]);
        }
    }
    return dist;
  };
  const you = spread(find('S'), spread(find('F')));
  const [r, c] = find('E')[0];
  return you[r][c] === Infinity ? -1 : you[r][c];
}` },
      spec: { fn: 'escape', cases: [t([['S..E', '....', 'F...']], 3), t([['S.E', '..F']], -1), t([['SE']], 1), t([['S#E']], -1), t([['S...E', '#####', 'F....']], 4), t([['S..E..F']], -1), t([['S..E...F']], 3),
        { gen: () => [Array.from({ length: 300 }, (_, r) => Array.from({ length: 300 }, (_, c) => (r + c === 0 ? 'S' : r === 299 && c === 299 ? 'E' : r % 2 && c !== (r % 4 === 1 ? 299 : 0) ? '#' : '.')).join(''))] }] } },

    { id: 'boats', emoji: '🛶', title: 'The Boat Rental', diff: 'Medium', w: ['timeline', 'leaderboard'], params: ['bookings'],
      statement: 'Each booking <code>[start, end]</code> needs one boat from start until end. A boat returned at time t can go out again at time t. Return the fewest boats that cover every booking.',
      examples: ['bookings = [[1,4],[2,5],[4,6]]  →  2   (the boat back at 4 goes straight out)'], limits: ['0 ≤ bookings.length ≤ 100,000', '0 ≤ start < end ≤ 1,000,000,000'],
      hints: ['You don\'t need to assign boats. What number are you really looking for?', 'It is the largest number of bookings going on <b>at the same moment</b>. That number changes only at starts and ends.', 'Go through the bookings by start time. For each new one, which boat would you check first?', 'Sort by start and keep a min-heap of return times. If the earliest return ≤ start, pop it. Push the new end. The answer is the largest heap size. Sorting all starts and all ends separately also works.'],
      why: '"Fewest boats" means <b>most overlaps at once</b>. The boundary rule (back at 4, out at 4) decides between < and ≤.',
      code: { python: `def fewest_boats(bookings):
    import heapq
    out = []                        # return times of boats on the water
    best = 0
    for start, end in sorted(bookings):
        while out and out[0] <= start:
            heapq.heappop(out)
        heapq.heappush(out, end)
        best = max(best, len(out))
    return best`, javascript: `function fewest_boats(bookings) {
  // No heap needed: walk through sorted starts and sorted ends together.
  const starts = bookings.map((b) => b[0]).sort((a, b) => a - b);
  const ends = bookings.map((b) => b[1]).sort((a, b) => a - b);
  let back = 0, best = 0;
  for (let i = 0; i < starts.length; i++) {
    while (ends[back] <= starts[i]) back++;
    best = Math.max(best, i + 1 - back);
  }
  return best;
}` },
      spec: { fn: 'fewest_boats', cases: [t([[[1, 4], [2, 5], [4, 6]]], 2), t([[]], 0), t([[[1, 2], [2, 3], [3, 4]]], 1), t([[[1, 10], [2, 9], [3, 8]]], 3), t([[[5, 6], [1, 2]]], 1),
        { gen: () => { const s = ints(100000, 0, 900000000, 13), d = ints(100000, 1, 90000000, 17); return [s.map((x, i) => [x, x + d[i]])]; } }] } },

    { id: 'castle', emoji: '🏰', title: 'Building the Castle', diff: 'Hard', w: ['questchain', 'savepoint'], params: ['days', 'rules'],
      statement: 'Job i takes <code>days[i]</code> days. Each rule <code>[a, b]</code> says job a must finish before job b starts. You have unlimited workers, so jobs may overlap whenever the rules allow. Return the fewest days to finish everything, or −1 if the rules can never be satisfied.',
      examples: ['days = [3,2,4,1], rules = [[0,2],[1,2],[2,3]]  →  8   (3 + 4 + 1)'], limits: ['1 ≤ days.length ≤ 50,000', '0 ≤ rules.length ≤ 100,000', '1 ≤ days[i] ≤ 1000'],
      hints: ['With unlimited workers, when exactly can a job begin?', 'It begins when the <b>last</b> of its required jobs finishes. So you need those finish times first.', 'Handle the jobs in an order where everything required comes earlier. If no such order exists, the answer is −1.', 'Count each job\'s locks and queue the ones with zero. When you pop job u, finish[u] = start[u] + days[u], and for each v that waits on it, start[v] = max(start[v], finish[u]). If some job never gets popped, return −1.'],
      why: 'An <b>ordering</b> problem carrying a <b>best value</b> along with it. Unlocking order plus a saved answer per job.',
      code: { python: `def castle_days(days, rules):
    from collections import deque
    n = len(days)
    after = [[] for _ in range(n)]
    locks = [0] * n
    for a, b in rules:
        after[a].append(b)
        locks[b] += 1
    start = [0] * n
    q = deque(i for i in range(n) if locks[i] == 0)
    done = best = 0
    while q:
        u = q.popleft()
        done += 1
        finish = start[u] + days[u]
        best = max(best, finish)
        for v in after[u]:
            start[v] = max(start[v], finish)
            locks[v] -= 1
            if locks[v] == 0:
                q.append(v)
    return best if done == n else -1`, javascript: `function castle_days(days, rules) {
  const n = days.length;
  const after = Array.from({ length: n }, () => []), locks = new Array(n).fill(0), start = new Array(n).fill(0);
  for (const [a, b] of rules) { after[a].push(b); locks[b]++; }
  const q = [];
  for (let i = 0; i < n; i++) if (!locks[i]) q.push(i);
  let best = 0;
  for (let h = 0; h < q.length; h++) {
    const u = q[h], finish = start[u] + days[u];
    best = Math.max(best, finish);
    for (const v of after[u]) {
      start[v] = Math.max(start[v], finish);
      if (--locks[v] === 0) q.push(v);
    }
  }
  return q.length === n ? best : -1;
}` },
      spec: { fn: 'castle_days', cases: [t([[3, 2, 4, 1], [[0, 2], [1, 2], [2, 3]]], 8), t([[5, 9], []], 9), t([[1, 1], [[0, 1], [1, 0]]], -1), t([[2], []], 2), t([[4, 1, 1, 6], [[0, 1], [1, 2]]], 6), t([[1, 1, 1], [[0, 0]]], -1),
        { gen: () => { const n = 50000, r = rnd(23), rules = []; for (let i = 0; i < 100000; i++) { const a = Math.floor(r() * (n - 1)); rules.push([a, Math.min(n - 1, a + 1 + Math.floor(r() * 50))]); } return [ints(n, 1, 1000, 29), rules]; } }] } },

    { id: 'voucher', emoji: '🎟️', title: 'One Free Ride', diff: 'Hard', w: ['gps'], params: ['n', 'roads', 'start', 'goal'],
      statement: 'There are <code>n</code> towns, numbered 0 to n − 1. Each road <code>[a, b, toll]</code> can be driven both ways. You have one voucher that makes a single road free, and you may use it at most once. Return the cheapest total toll from <code>start</code> to <code>goal</code>, or −1 if you can\'t get there.',
      examples: ['n = 3, roads = [[0,1,4],[1,2,9],[0,2,12]], start = 0, goal = 2  →  0   (drive 0-2 free)', 'n = 4, roads = [[0,1,5],[1,2,6],[2,3,7]], start = 0, goal = 3  →  11'], limits: ['1 ≤ n ≤ 5,000', '0 ≤ roads.length ≤ 10,000', '0 ≤ toll ≤ 1,000,000'],
      hints: ['Finding the cheapest route first and then freeing its priciest road is tempting. Check it on the first example.', 'Being in town 5 with the voucher is not the same as being in town 5 without it.', 'So there are really <b>2n places</b>: every town, twice. What does each road connect in that bigger map?', 'Run Dijkstra on (town, used). From (a, 0) you can go to (b, 0) paying the toll, or to (b, 1) for free. From (a, 1), only to (b, 1) paying. The answer is the cheaper of (goal, 0) and (goal, 1).'],
      why: 'Standard shortest path on a <b>map with an extra dimension</b>. When a power can be used once, put "have I used it?" into the state.',
      code: { python: `def cheapest_ride(n, roads, start, goal):
    import heapq
    graph = [[] for _ in range(n)]
    for a, b, toll in roads:
        graph[a].append((b, toll))
        graph[b].append((a, toll))
    done = set()
    heap = [(0, start, 0)]               # cost, town, voucher used?
    while heap:
        cost, town, used = heapq.heappop(heap)
        if town == goal:
            return cost
        if (town, used) in done:
            continue
        done.add((town, used))
        for nxt, toll in graph[town]:
            heapq.heappush(heap, (cost + toll, nxt, used))
            if not used:
                heapq.heappush(heap, (cost, nxt, 1))
    return -1`, javascript: `function cheapest_ride(n, roads, start, goal) {
  const graph = Array.from({ length: n }, () => []);
  for (const [a, b, toll] of roads) { graph[a].push([b, toll]); graph[b].push([a, toll]); }
  const heap = new MinPriorityQueue((x) => x[0]);   // [cost, town, voucher used?]
  const done = new Set();
  heap.enqueue([0, start, 0]);
  while (heap.size()) {
    const [cost, town, used] = heap.dequeue();
    if (town === goal) return cost;
    const key = town * 2 + used;
    if (done.has(key)) continue;
    done.add(key);
    for (const [nxt, toll] of graph[town]) {
      heap.enqueue([cost + toll, nxt, used]);
      if (!used) heap.enqueue([cost, nxt, 1]);
    }
  }
  return -1;
}` },
      spec: { fn: 'cheapest_ride', cases: [t([3, [[0, 1, 4], [1, 2, 9], [0, 2, 12]], 0, 2], 0), t([4, [[0, 1, 5], [1, 2, 6], [2, 3, 7]], 0, 3], 11), t([2, [], 0, 1], -1), t([1, [], 0, 0], 0), t([5, [[0, 1, 3], [1, 4, 3], [0, 2, 1], [2, 3, 100], [3, 4, 1]], 0, 4], 2)] } },

    { id: 'boss-tree', emoji: '👔', title: 'The Fair Bosses', diff: 'Medium', w: ['commander'], params: ['root'],
      statement: 'A company is a binary tree, and each node\'s value is that person\'s salary. A boss is <b>fair</b> if their salary is no more than the average salary of <b>everyone below them</b> (all levels, not just direct reports). People with nobody below them are not bosses. Return the number of fair bosses.',
      examples: ['root = [5,4,8,1,9]  →  2   (5 ≤ 22/4 and 4 ≤ 10/2)'], limits: ['0 ≤ number of nodes ≤ 100,000', 'The tree is at most 200 levels deep', '1 ≤ salary ≤ 1,000,000'],
      hints: ['For one boss, which two numbers about the people below would settle it?', 'You need the total salary and the headcount below. Collecting them separately for every boss walks the same people many times.', 'What could each person report upward so their boss has both numbers right away?', 'Return (sum, count) for each subtree, with (0, 0) for an empty one. At a node, add up both sides. If count > 0 and salary × count ≤ sum, it is fair. Then report the totals with yourself included.'],
      why: 'You are asked for a count, but each node must <b>report something else</b>: a sum and a headcount. Comparing salary × count with the sum avoids decimals.',
      code: { python: `def fair_bosses(root):
    fair = 0
    def report(node):
        nonlocal fair
        if node is None:
            return 0, 0
        ls, lc = report(node.left)
        rs, rc = report(node.right)
        total, people = ls + rs, lc + rc
        if people and node.val * people <= total:
            fair += 1
        return total + node.val, people + 1
    report(root)
    return fair`, javascript: `function fair_bosses(root) {
  let fair = 0;
  const report = (node) => {
    if (!node) return [0, 0];
    const [ls, lc] = report(node.left), [rs, rc] = report(node.right);
    const total = ls + rs, people = lc + rc;
    if (people && node.val * people <= total) fair++;
    return [total + node.val, people + 1];
  };
  report(root);
  return fair;
}` },
      spec: { fn: 'fair_bosses', args: ['tree'], cases: [t([[5, 4, 8, 1, 9]], 2), t([[]], 0), t([[7]], 0), t([[1, 2, 3]], 1), t([[3, 3, null, 3]], 2), t([[10, 1, null, 50]], 2), t([[9, 1, null, 2]], 1)] } },

    { id: 'islands-bridge', emoji: '🌉', title: 'When the Islands Meet', diff: 'Medium', w: ['alliance'], params: ['n', 'bridges'],
      statement: 'There are <code>n</code> islands, numbered 0 to n − 1. Each bridge <code>[day, a, b]</code> opens on that day and stays open. The list is <b>not</b> in order. Return the first day on which every island can be reached from every other, or −1 if that never happens. The answer is 0 if there is only one island.',
      examples: ['n = 4, bridges = [[9,2,3],[2,0,1],[5,1,0],[7,1,2]]  →  9'], limits: ['1 ≤ n ≤ 100,000', '0 ≤ bridges.length ≤ 200,000', '1 ≤ day ≤ 1,000,000,000'],
      hints: ['In what order would you want to hear about the bridges?', 'After sorting by day, checking full reachability after every bridge is far too slow. What does one new bridge actually change?', 'A bridge either joins two separate groups or does nothing. How many joins until everything is one group?', 'Sort by day. Use union-find with groups = n. Each successful union lowers groups by 1. When it reaches 1, return that day.'],
      why: 'Edges arrive over time and you only ask <b>"is it all one group yet?"</b>. Counting groups turns that into a single number.',
      code: { python: `def all_connected(n, bridges):
    if n == 1:
        return 0
    parent = list(range(n))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    groups = n
    for day, a, b in sorted(bridges):
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[ra] = rb
            groups -= 1
            if groups == 1:
                return day
    return -1`, javascript: `function all_connected(n, bridges) {
  if (n === 1) return 0;
  const parent = Array.from({ length: n }, (_, i) => i);
  const find = (x) => { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; };
  let groups = n;
  for (const [day, a, b] of [...bridges].sort((p, q) => p[0] - q[0])) {
    const ra = find(a), rb = find(b);
    if (ra === rb) continue;
    parent[ra] = rb;
    if (--groups === 1) return day;
  }
  return -1;
}` },
      spec: { fn: 'all_connected', cases: [t([4, [[9, 2, 3], [2, 0, 1], [5, 1, 0], [7, 1, 2]]], 9), t([1, []], 0), t([2, []], -1), t([3, [[4, 0, 1], [4, 1, 2]]], 4), t([3, [[1, 0, 1], [2, 1, 0]]], -1),
        { gen: () => { const n = 100000, r = rnd(31), out = []; for (let i = 1; i < n; i++) out.push([1 + Math.floor(r() * 1e9), i, Math.floor(r() * i)]); for (let i = 0; i < n; i++) out.push([1 + Math.floor(r() * 1e9), Math.floor(r() * n), Math.floor(r() * n)]); return [n, out]; } }] } },

    { id: 'nicknames', emoji: '🏷️', title: 'The Shortest Nicknames', diff: 'Hard', w: ['wordtree'], params: ['names'],
      statement: 'Everyone\'s nickname is the shortest beginning of their name that <b>no other name</b> starts with. If there is no such beginning, the nickname is the full name. All names are different. Return the nicknames in the same order.',
      examples: ['names = ["maya","marco","max","leo"]  →  ["may","mar","max","l"]', 'names = ["ann","anna"]  →  ["ann","anna"]'], limits: ['1 ≤ names.length ≤ 20,000', '1 ≤ length of a name ≤ 50, lowercase letters'],
      hints: ['For one name, how would you test whether a beginning is unique?', 'You keep asking "how many names start with this?". Comparing with every other name each time is the waste.', 'Names that begin the same way could share storage. What could you count along the way?', 'Build a trie where every node counts how many names pass through it. For each name, walk down and stop at the first node whose count is 1. If you run out of letters, use the full name.'],
      why: 'Every step is a <b>prefix question</b>. A counter on each trie node answers it as you walk. (A hash map from prefix to count also works, using more memory.)',
      code: { python: `def nicknames(names):
    root = {}
    for name in names:
        node = root
        for ch in name:
            node = node.setdefault(ch, {'count': 0})
            node['count'] += 1
    out = []
    for name in names:
        node, nick = root, name
        for i, ch in enumerate(name):
            node = node[ch]
            if node['count'] == 1:
                nick = name[:i + 1]
                break
        out.append(nick)
    return out`, javascript: `function nicknames(names) {
  const root = { kids: {}, count: 0 };
  for (const name of names) {
    let node = root;
    for (const ch of name) {
      node = node.kids[ch] ??= { kids: {}, count: 0 };
      node.count++;
    }
  }
  return names.map((name) => {
    let node = root;
    for (let i = 0; i < name.length; i++) {
      node = node.kids[name[i]];
      if (node.count === 1) return name.slice(0, i + 1);
    }
    return name;
  });
}` },
      spec: { fn: 'nicknames', cases: [t([['maya', 'marco', 'max', 'leo']], ['may', 'mar', 'max', 'l']), t([['ann', 'anna']], ['ann', 'anna']), t([['z']], ['z']), t([['ab', 'cd']], ['a', 'c']), t([['a', 'ab', 'abc', 'abd']], ['a', 'ab', 'abc', 'abd']),
        { gen: () => { const r = rnd(37), seen = new Set(); while (seen.size < 20000) { let s = 'a'.repeat(30); for (let i = 0; i < 12; i++) s += 'abc'[Math.floor(r() * 3)]; seen.add(s); } return [[...seen]]; } }] } },
  ];
  DQ.B = Object.fromEntries(DQ.BOSSES.map((b) => [b.id, b]));
  DQ.bossStarter = (b) => ({
    python: `def ${b.spec.fn}(${b.params.join(', ')}):\n    # your code here\n    pass\n`,
    javascript: `function ${b.spec.fn}(${b.params.join(', ')}) {\n  // your code here\n}\n`,
  });
  // Empty shell of a mission's solution: same class, same method names, no bodies.
  DQ.missionStarter = (code, spec) => {
    const py = [...code.python.matchAll(/^(class \w+:|    def (?!_walk)\w+\(self.*\):)$/gm)].map((m) => m[1]);
    const js = spec.cls ? [`class ${spec.cls} {`, ...[...code.javascript.matchAll(/^  (?!walk)(\w+\([^)]*\)) \{/gm)].map((m) => `  ${m[1]} {\n    \n  }`), '}'].join('\n')
      : code.javascript.match(/^var .*\{$/m)[0] + '\n  // your code here\n};';
    return { python: py.map((l) => (l.startsWith('class') ? l : l + '\n        pass')).join('\n\n').replace(':\n\n', ':\n') + '\n', javascript: js + '\n' };
  };
})();
