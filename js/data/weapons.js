// The Arsenal: every DSA pattern is a weapon. Each one says WHEN to pull it out (signals),
// WHEN NOT to (traps), and HOW it thinks — so you learn to pick, not memorize.
DQ.CLASSES = [
  ['start', 'Start Here', 'Every fight begins with these two.'],
  ['memory', 'Memory Gear', 'Remember things so you never re-scan.'],
  ['move', 'Movement', 'Walk the array smartly instead of re-walking it.'],
  ['precision', 'Precision', 'Eliminate half the world in one shot.'],
  ['order', 'Order Keepers', 'Sort it, stack it, or track what is still "open" or "waiting".'],
  ['map', 'Map Explorers', 'Grids, trees, graphs, and every possible choice.'],
  ['graph', 'Graph Gear', 'Dependencies, alliances and roads with different lengths.'],
  ['strategy', 'Strategy', 'Never fight the same battle twice.'],
];

DQ.WEAPONS = [
  {
    id: 'fists', emoji: '👊', name: 'Fists', real: 'Brute Force', cls: 'start', color: '#DB6A5E',
    tagline: 'Try everything. Always works. Usually slow.',
    analogy: 'Your fists never run out of ammo and never miss — but punching through a wall takes forever. Every fight starts by asking: "could I just punch?" Even when the answer is no, punching shows you exactly WHERE the wasted effort is. That waste tells you which real weapon to grab.',
    kid: 'Want two cards that add up to 10? Pick up card 1 and compare it with every other card. Then card 2 with every other card. And so on. Boring, but you will definitely find them.',
    signals: ['Tiny input (n ≤ 20 or so)', 'You have NO idea yet — always start here', '"Check every pair / every subset"', 'You need a correct answer to test your fast one against'],
    notWhen: ['n ≥ 10⁴ with two nested loops (≈10⁸ steps → Time Limit Exceeded)', 'n ≥ 25 with "try every subset" (2²⁵ ≈ 33 million and growing fast)'],
    think: ['List every possible candidate answer', 'Check each candidate', 'Keep the best (or the first valid one)', 'Now ask: which work did I repeat? That repeat is your clue for the real weapon'],
    cost: { before: '—', after: 'O(n²) / O(2ⁿ)' }, space: 'O(1)',
    viz: 'pairs',
    template: {
      python: `def brute(nums, target):
    n = len(nums)
    for i in range(n):            # every first choice
        for j in range(i + 1, n): # every second choice
            if nums[i] + nums[j] == target:
                return [i, j]
    return []`,
      javascript: `function brute(nums, target) {
  for (let i = 0; i < nums.length; i++)        // every first choice
    for (let j = i + 1; j < nums.length; j++)  // every second choice
      if (nums[i] + nums[j] === target) return [i, j];
  return [];
}`,
    },
    practice: [['Two Sum', 1, 'two-sum'], ['Contains Duplicate', 217, 'contains-duplicate']],
  },
  {
    id: 'knife', emoji: '🔪', name: 'Knife', real: 'Greedy', cls: 'start', color: '#B02A2A',
    tagline: 'Make the best move right now. Never look back.',
    analogy: 'A knife is fast and needs no reloading — but it only works up close. Greedy means: at every step, take the move that looks best right now and never undo it. It is deadly when "best now" can never hurt you later. When a choice now can block a better choice later, the knife fails and you need Save Points (DP).',
    kid: 'Collecting coins in a row, you may only move forward. Greedy says: just remember the best thing you have seen so far and decide on the spot. No going back.',
    signals: ['A running "best so far" decides everything', '"Buy low, sell high" once', '"Can you reach the end?" (Jump Game), gas stations', 'Sorting first makes the right choice obvious', 'You can argue "taking the best now never hurts later"'],
    notWhen: ['A choice now can ruin a later option (House Robber, Coin Change with odd coins) → Save Points', 'You can find a small counter-example where greedy loses', 'The input is a list of [start, end] ranges → 📅 Timeline has the interval playbook'],
    think: ['Decide what "best right now" means', 'Often: sort first so the best move is at the front', 'Walk once, carry a running best', 'Try hard to break it with a counter-example before trusting it'],
    cost: { before: 'O(n²)', after: 'O(n) or O(n log n)' }, space: 'O(1)',
    viz: 'stock',
    template: {
      python: `def max_profit(prices):
    min_price = float('inf')   # best buy seen so far
    best = 0
    for p in prices:
        best = max(best, p - min_price)  # sell today?
        min_price = min(min_price, p)    # buy today is cheaper?
    return best`,
      javascript: `function maxProfit(prices) {
  let minPrice = Infinity, best = 0;   // best buy seen so far
  for (const p of prices) {
    best = Math.max(best, p - minPrice);  // sell today?
    minPrice = Math.min(minPrice, p);     // buy today is cheaper?
  }
  return best;
}`,
    },
    practice: [['Best Time to Buy and Sell Stock', 121, 'best-time-to-buy-and-sell-stock'], ['Maximum Subarray', 53, 'maximum-subarray'], ['Jump Game', 55, 'jump-game'], ['Gas Station', 134, 'gas-station']],
  },
  {
    id: 'radar', emoji: '📡', name: 'Radar', real: 'Hash Map / Hash Set', cls: 'memory', color: '#31AAA9',
    tagline: 'Remember everything you have seen. Ask "seen X?" in one step.',
    analogy: 'Without radar, every time you wonder "is there an enemy at spot X?" you walk the whole map again. With radar, everything you have spotted is on screen — one glance answers it. A hash map trades a little memory for instant lookups: O(n) re-scanning becomes O(1).',
    kid: 'Instead of searching the whole class for someone named "Sam" every time, you keep a notebook: name → seat number. Now finding Sam takes one look.',
    signals: ['"Find the pair / partner / complement"', 'Count how often things appear (frequency)', '"Have I seen this before?" / duplicates', 'Group things that are "the same" (anagrams)', 'You keep searching for ONE specific value inside a loop'],
    notWhen: ['You need things in sorted order → Leaderboard or sort', 'The array is sorted and memory is limited → Pincer', 'You need "nearest / smaller than", not exact match'],
    think: ['Ask: what am I searching for over and over?', 'Decide key → value (e.g. number → index, char → count)', 'Walk once: check the radar first, then record the current item', 'Answer each lookup in O(1)'],
    cost: { before: 'O(n²)', after: 'O(n)' }, space: 'O(n)',
    viz: 'twosum',
    template: {
      python: `def two_sum(nums, target):
    seen = {}                       # value -> index
    for i, x in enumerate(nums):
        need = target - x
        if need in seen:            # radar check: O(1)
            return [seen[need], i]
        seen[x] = i                 # put x on the radar
    return []`,
      javascript: `function twoSum(nums, target) {
  const seen = new Map();            // value -> index
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i]; // O(1)
    seen.set(nums[i], i);            // put it on the radar
  }
  return [];
}`,
    },
    practice: [['Two Sum', 1, 'two-sum'], ['Group Anagrams', 49, 'group-anagrams'], ['Longest Consecutive Sequence', 128, 'longest-consecutive-sequence'], ['Contains Duplicate', 217, 'contains-duplicate']],
  },
  {
    id: 'ammo', emoji: '📏', name: 'Mile Markers', real: 'Prefix Sum', cls: 'memory', color: '#D19A2E',
    tagline: 'Pre-compute running totals. Any range sum = one subtraction.',
    analogy: 'Highway mile markers: to know the distance from mile 12 to mile 40 you don\'t drive it — you compute 40 − 12. Store "total so far" at every position once, and the sum of ANY stretch becomes P[right+1] − P[left]. Pair it with Radar to count stretches that hit a target sum, even with negative numbers.',
    kid: 'Keep a running score after every round of a game. Want to know how many points you scored in rounds 3 to 7? Score after round 7 minus score after round 2.',
    signals: ['"Sum of subarray / range sum"', 'Many queries on the same array', '"Subarray sum equals K" WITH negative numbers', '"Equal number of 0s and 1s" (turn 0 into −1)', 'Contiguous stretch + exact total'],
    notWhen: ['All numbers positive and you want longest/shortest window → Scope is simpler', 'The array keeps changing (updates) → needs a Fenwick/segment tree'],
    think: ['Build P where P[0] = 0 and P[i+1] = P[i] + nums[i]', 'Sum(i..j) = P[j+1] − P[i]', 'To count sums = k: at each step ask the radar "how many earlier P equal current − k?"', 'Record the current P on the radar'],
    cost: { before: 'O(n²)', after: 'O(n)' }, space: 'O(n)',
    viz: 'prefix',
    template: {
      python: `from collections import defaultdict

def subarray_sum(nums, k):
    seen = defaultdict(int)
    seen[0] = 1          # empty prefix
    running = count = 0
    for x in nums:
        running += x
        count += seen[running - k]  # earlier prefixes that complete k
        seen[running] += 1
    return count`,
      javascript: `function subarraySum(nums, k) {
  const seen = new Map([[0, 1]]);   // empty prefix
  let running = 0, count = 0;
  for (const x of nums) {
    running += x;
    count += seen.get(running - k) || 0;  // earlier prefixes that complete k
    seen.set(running, (seen.get(running) || 0) + 1);
  }
  return count;
}`,
    },
    practice: [['Range Sum Query - Immutable', 303, 'range-sum-query-immutable'], ['Subarray Sum Equals K', 560, 'subarray-sum-equals-k'], ['Contiguous Array', 525, 'contiguous-array'], ['Product of Array Except Self', 238, 'product-of-array-except-self']],
  },
  {
    id: 'leaderboard', emoji: '🏆', name: 'Leaderboard', real: 'Heap / Priority Queue', cls: 'memory', color: '#DB6A5E',
    tagline: 'Always know the top (or bottom) item instantly — even while things change.',
    analogy: 'A live game leaderboard: players keep arriving, and you always know who is #1 without re-sorting everyone. A heap gives you the smallest (or largest) item in O(1) and adds/removes in O(log n). Trick: to keep the top K, use a MIN-heap of size K — its top is the weakest member, the gatekeeper who gets kicked out first.',
    kid: 'A VIP club with only K seats. The weakest member sits by the door. A new person comes: stronger than the door-sitter? They swap in. Weaker? Go home.',
    signals: ['"K largest / K smallest / Kth largest"', '"Top K frequent"', '"Merge K sorted lists"', '"Median of a data stream"', 'Repeatedly grab the smallest/most urgent thing (scheduling, Dijkstra)'],
    notWhen: ['You need ALL items in order once → just sort', 'You need to look up arbitrary items → Radar'],
    think: ['Decide: min-heap or max-heap? (top K largest → min-heap of size K)', 'Push each item', 'If the heap grows past K, pop the top (the weakest)', 'At the end, the top is the Kth best'],
    cost: { before: 'O(n log n)', after: 'O(n log k)' }, space: 'O(k)',
    viz: 'heap',
    template: {
      python: `import heapq

def kth_largest(nums, k):
    club = []                      # min-heap of the top k
    for x in nums:
        heapq.heappush(club, x)
        if len(club) > k:
            heapq.heappop(club)    # kick out the weakest
    return club[0]                 # gatekeeper = kth largest`,
      javascript: `// JS has no built-in heap; MinPriorityQueue exists on LeetCode.
function findKthLargest(nums, k) {
  const club = new MinPriorityQueue();   // top k so far
  for (const x of nums) {
    club.enqueue(x);
    if (club.size() > k) club.dequeue(); // kick out the weakest
  }
  return club.front();                   // gatekeeper = kth largest
}`,
    },
    practice: [['Kth Largest Element in an Array', 215, 'kth-largest-element-in-an-array'], ['Top K Frequent Elements', 347, 'top-k-frequent-elements'], ['K Closest Points to Origin', 973, 'k-closest-points-to-origin'], ['Merge k Sorted Lists', 23, 'merge-k-sorted-lists']],
  },
  {
    id: 'pincer', emoji: '🗜️', name: 'Pincer', real: 'Two Pointers', cls: 'move', color: '#1E8786',
    tagline: 'Squeeze a sorted line from both ends.',
    analogy: 'Two soldiers start at opposite ends of a hallway and walk toward each other. Each step, ONE of them moves — the one who is "wrong". Because the line is sorted, every move safely rules out a whole candidate forever. n² pairs become n steps, with zero extra memory.',
    kid: 'Kids are lined up shortest to tallest. You need two whose heights add to 10. Take the shortest + the tallest. Too much? Send the tallest away (they are too tall for everyone). Too little? Send the shortest away.',
    signals: ['Array is SORTED (or you are allowed to sort it)', '"Pair / triplet with sum"', 'Palindrome check', 'Reverse / partition / remove duplicates IN PLACE', '"O(1) extra space"', 'Container / two walls / two ends'],
    notWhen: ['Unsorted and you must return original indices → Radar', 'Stretch must be contiguous with a condition → Scope (both pointers move the same way)'],
    think: ['L at the start, R at the end', 'Look at nums[L] and nums[R] together', 'Too small → L++ ; too big → R−− ; just right → done', 'Ask: why can the item I just dropped NEVER be in the answer?'],
    cost: { before: 'O(n²)', after: 'O(n)' }, space: 'O(1)',
    viz: 'pincer',
    template: {
      python: `def two_sum_sorted(nums, target):
    L, R = 0, len(nums) - 1
    while L < R:
        s = nums[L] + nums[R]
        if s == target:
            return [L + 1, R + 1]
        if s < target:
            L += 1      # need bigger
        else:
            R -= 1      # need smaller
    return []`,
      javascript: `function twoSum(nums, target) {
  let L = 0, R = nums.length - 1;
  while (L < R) {
    const s = nums[L] + nums[R];
    if (s === target) return [L + 1, R + 1];
    if (s < target) L++;   // need bigger
    else R--;              // need smaller
  }
  return [];
}`,
    },
    practice: [['Valid Palindrome', 125, 'valid-palindrome'], ['Two Sum II', 167, 'two-sum-ii-input-array-is-sorted'], ['3Sum', 15, '3sum'], ['Container With Most Water', 11, 'container-with-most-water']],
  },
  {
    id: 'scope', emoji: '🔭', name: 'Scope', real: 'Sliding Window', cls: 'move', color: '#31AAA9',
    tagline: 'A window that stretches right and shrinks left over a contiguous stretch.',
    analogy: 'A caterpillar crawling along a branch: the head moves forward eating leaves; when the stomach breaks a rule (too full, duplicate leaf), the tail catches up until it is fine again. Both ends only ever move forward, so each item enters once and leaves once → O(n).',
    kid: 'You look through a paper tube along a row of letters. Slide the front forward. If you see a letter twice inside the tube, pull the back forward until the copy is gone. Remember the longest tube you ever had.',
    signals: ['"Substring" / "subarray" (= CONTIGUOUS)', '"Longest / shortest / maximum ... such that ..."', '"At most K distinct / K replacements"', '"Window of size k"', '"Without repeating characters"', '"Minimum window containing ..."'],
    notWhen: ['Negative numbers + exact sum target → Mile Markers + Radar', 'Items do not need to be contiguous (subsequence) → Save Points'],
    think: ['left = 0; walk right across the array', 'Add item[right] into the window state (set/count/sum)', 'WHILE the window breaks the rule → remove item[left], left++', 'Window is valid now → update the best answer'],
    cost: { before: 'O(n²) or O(n³)', after: 'O(n)' }, space: 'O(k)',
    viz: 'window',
    template: {
      python: `def longest_unique(s):
    seen = set()
    left = best = 0
    for right, ch in enumerate(s):
        while ch in seen:          # window broke the rule
            seen.remove(s[left])
            left += 1
        seen.add(ch)
        best = max(best, right - left + 1)
    return best`,
      javascript: `function lengthOfLongestSubstring(s) {
  const seen = new Set();
  let left = 0, best = 0;
  for (let right = 0; right < s.length; right++) {
    while (seen.has(s[right])) {   // window broke the rule
      seen.delete(s[left]);
      left++;
    }
    seen.add(s[right]);
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
    },
    practice: [['Longest Substring Without Repeating Characters', 3, 'longest-substring-without-repeating-characters'], ['Longest Repeating Character Replacement', 424, 'longest-repeating-character-replacement'], ['Minimum Size Subarray Sum', 209, 'minimum-size-subarray-sum'], ['Minimum Window Substring', 76, 'minimum-window-substring']],
  },
  {
    id: 'tortoise', emoji: '🐇', name: 'Tortoise & Hare', real: 'Fast & Slow Pointers', cls: 'move', color: '#D19A2E',
    tagline: 'Two runners at different speeds. If there is a loop, they meet.',
    analogy: 'On a circular race track the faster runner always laps the slower one. On a straight track the fast one just reaches the finish. Move slow by 1 and fast by 2: they meet ⇔ there is a cycle. When fast reaches the end, slow is exactly in the middle. All with O(1) memory.',
    kid: 'A turtle and a rabbit run on a path. If the path is a circle, the rabbit eventually comes from behind and bumps into the turtle. If it is a straight road, the rabbit just finishes.',
    signals: ['Linked list + "cycle"', '"Middle of the linked list" in one pass', '"Find the duplicate" with O(1) space (array as linked list)', '"Happy number" / repeating sequences', 'Linked list + "O(1) memory"'],
    notWhen: ['Memory is not limited → a Radar of visited nodes is simpler to write', 'Not a "next pointer" structure'],
    think: ['slow = fast = head', 'Loop while fast and fast.next exist', 'slow moves 1, fast moves 2', 'slow == fast → cycle; fast hits null → no cycle'],
    cost: { before: 'O(n) memory', after: 'O(1) memory' }, space: 'O(1)',
    viz: 'cycle',
    template: {
      python: `def has_cycle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            return True
    return False`,
      javascript: `function hasCycle(head) {
  let slow = head, fast = head;
  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow === fast) return true;
  }
  return false;
}`,
    },
    practice: [['Linked List Cycle', 141, 'linked-list-cycle'], ['Middle of the Linked List', 876, 'middle-of-the-linked-list'], ['Linked List Cycle II', 142, 'linked-list-cycle-ii'], ['Find the Duplicate Number', 287, 'find-the-duplicate-number']],
  },
  {
    id: 'sniper', emoji: '🎯', name: 'Sniper', real: 'Binary Search', cls: 'precision', color: '#B02A2A',
    tagline: 'Every shot eliminates half of the map.',
    analogy: 'A sniper doesn\'t spray bullets. One precise shot at the middle tells you which half the target is NOT in — and that half is gone forever. 1,000,000,000 options need only ~30 shots. Works on ANY "sorted yes/no line": a sorted array, or answers like "if speed 4 works, speed 5 also works".',
    kid: 'Guess my number from 1 to 100. Say 50. "Higher!" Now 1–50 are all dead. Say 75. "Lower!" Gone again. Seven guesses is always enough.',
    signals: ['"Sorted array" + find something', '"Must run in O(log n)"', '"First / last position", "insert position"', '"Minimum speed / capacity / days such that ..."', '"Minimize the maximum" / "maximize the minimum"', 'Huge numbers (10⁹) where trying every value is impossible'],
    notWhen: ['No sorted order and no "if x works, bigger x works" rule', 'You need every element anyway (O(n) is the floor)'],
    think: ['Define the search space [lo, hi] (indices OR answer values)', 'Write a yes/no check that is monotonic: ✗✗✗✓✓✓', 'mid = (lo + hi) // 2 → check(mid)', 'Keep the half that can still contain the FIRST ✓; repeat until lo == hi'],
    cost: { before: 'O(n)', after: 'O(log n)' }, space: 'O(1)',
    viz: 'bsearch',
    template: {
      python: `def first_true(lo, hi, ok):
    # ok(x) looks like False False ... True True
    while lo < hi:
        mid = (lo + hi) // 2
        if ok(mid):
            hi = mid        # mid works: answer is mid or left of it
        else:
            lo = mid + 1    # mid fails: answer is right of it
    return lo`,
      javascript: `function firstTrue(lo, hi, ok) {
  // ok(x) looks like false false ... true true
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (ok(mid)) hi = mid;   // mid works: answer is mid or left
    else lo = mid + 1;       // mid fails: answer is right
  }
  return lo;
}`,
    },
    practice: [['Binary Search', 704, 'binary-search'], ['Search Insert Position', 35, 'search-insert-position'], ['Koko Eating Bananas', 875, 'koko-eating-bananas'], ['Find Minimum in Rotated Sorted Array', 153, 'find-minimum-in-rotated-sorted-array']],
  },
  {
    id: 'stack', emoji: '🥞', name: 'Plate Stack', real: 'Stack', cls: 'order', color: '#31AAA9',
    tagline: 'Last in, first out. Remember what is still "open".',
    analogy: 'A stack of plates: you can only take the top one. Perfect whenever the MOST RECENT unfinished thing must be finished first — brackets, nested folders, undo buttons, expression evaluation.',
    kid: 'Russian dolls: you open big, medium, small. To close them you MUST close small first, then medium, then big. The last one opened is the first one closed.',
    signals: ['Matching brackets / tags / nesting', '"Undo", "backspace", "go back"', 'Evaluate expressions / decode strings like "3[ab]"', 'The most recent unmatched thing matters', 'Turning recursion into a loop'],
    notWhen: ['You need the OLDEST waiting item first → queue (Ripple)', 'Need next greater/smaller → Bouncer (a stack kept in order)'],
    think: ['Walk left to right', 'Opener / new context → push', 'Closer → pop and check it matches', 'At the end, anything left on the stack is unfinished'],
    cost: { before: 'O(n²)', after: 'O(n)' }, space: 'O(n)',
    viz: 'stack',
    template: {
      python: `def is_valid(s):
    pairs = {')': '(', ']': '[', '}': '{'}
    stack = []
    for ch in s:
        if ch in '([{':
            stack.append(ch)
        elif not stack or stack.pop() != pairs[ch]:
            return False
    return not stack`,
      javascript: `function isValid(s) {
  const pairs = { ')': '(', ']': '[', '}': '{' };
  const stack = [];
  for (const ch of s) {
    if ('([{'.includes(ch)) stack.push(ch);
    else if (stack.pop() !== pairs[ch]) return false;
  }
  return stack.length === 0;
}`,
    },
    practice: [['Valid Parentheses', 20, 'valid-parentheses'], ['Min Stack', 155, 'min-stack'], ['Evaluate Reverse Polish Notation', 150, 'evaluate-reverse-polish-notation'], ['Decode String', 394, 'decode-string']],
  },
  {
    id: 'bouncer', emoji: '🚪', name: 'Bouncer', real: 'Monotonic Stack', cls: 'order', color: '#1E8786',
    tagline: 'A stack kept in order. When someone stronger arrives, the weaker ones get their answer and leave.',
    analogy: 'People wait at the door, each wanting to know "who is the next person taller than me?". When a tall person arrives, every shorter person still WAITING finally gets their answer — "it\'s you!" — and leaves. The waiters left behind are always in sorted order (that\'s the "monotonic" part). Each item is pushed once and popped once → O(n), even with the inner while loop.',
    kid: 'Cold days wait in a line for a warmer day. When a hot day shows up, all the colder days at the end of the line shout "finally!" and leave, writing down how long they waited.',
    signals: ['"Next greater / next smaller element"', '"How many days until a warmer temperature"', '"Previous smaller" / stock span', 'Largest rectangle in histogram', 'Trapping rain water (one approach)'],
    notWhen: ['You need the max of a sliding window → monotonic DEQUE (cousin)', 'Just matching pairs → plain Stack'],
    think: ['Stack holds INDICES still waiting for an answer', 'For each new item i:', 'WHILE stack top is weaker than item i → pop it, its answer is i', 'Push i (now it waits too)'],
    cost: { before: 'O(n²)', after: 'O(n)' }, space: 'O(n)',
    viz: 'mono',
    template: {
      python: `def daily_temperatures(t):
    ans = [0] * len(t)
    waiting = []                         # indices, colder ones on top
    for i, temp in enumerate(t):
        while waiting and temp > t[waiting[-1]]:
            j = waiting.pop()
            ans[j] = i - j               # j finally found a warmer day
        waiting.append(i)
    return ans`,
      javascript: `function dailyTemperatures(t) {
  const ans = new Array(t.length).fill(0);
  const waiting = [];                       // indices
  for (let i = 0; i < t.length; i++) {
    while (waiting.length && t[i] > t[waiting.at(-1)]) {
      const j = waiting.pop();
      ans[j] = i - j;                       // found a warmer day
    }
    waiting.push(i);
  }
  return ans;
}`,
    },
    practice: [['Daily Temperatures', 739, 'daily-temperatures'], ['Next Greater Element I', 496, 'next-greater-element-i'], ['Online Stock Span', 901, 'online-stock-span'], ['Largest Rectangle in Histogram', 84, 'largest-rectangle-in-histogram']],
  },
  {
    id: 'ripple', emoji: '🌊', name: 'Ripple', real: 'BFS (Breadth-First Search)', cls: 'map', color: '#31AAA9',
    tagline: 'Spread out layer by layer. The first time you reach something is the shortest way.',
    analogy: 'Drop a stone in a pond: the ripple reaches everything 1 step away, then 2 steps, then 3. So the FIRST time the ripple touches a spot, that is the minimum number of steps to it. Use a queue (first in, first out) so near things are handled before far things.',
    kid: 'Spilled paint on a tiled floor. Each second it spreads to the tiles touching it. The tile it reaches at second 5 is exactly 5 tiles away.',
    signals: ['"Shortest path" in an unweighted grid/graph', '"Minimum number of steps / moves / minutes"', '"Level order" (trees)', 'Spreading: rotting oranges, fire, infection', '"Nearest" exit / gate / 0', 'Flood fill a region (DFS works too)'],
    notWhen: ['Edges have different weights → Dijkstra (Ripple + Leaderboard)', 'You need ALL paths/combinations → Explorer'],
    think: ['Put the start(s) in a queue, mark them visited', 'Pop the front; look at its neighbors', 'Unvisited neighbor → mark visited AND push (mark when pushing!)', 'Count layers if you need distance'],
    cost: { before: 'exponential paths', after: 'O(V + E)' }, space: 'O(V)',
    viz: 'grid',
    template: {
      python: `from collections import deque

def bfs(grid, sr, sc):
    R, C = len(grid), len(grid[0])
    q = deque([(sr, sc)])
    seen = {(sr, sc)}
    steps = 0
    while q:
        for _ in range(len(q)):          # one layer of the ripple
            r, c = q.popleft()
            for dr, dc in ((1,0), (-1,0), (0,1), (0,-1)):
                nr, nc = r + dr, c + dc
                if 0 <= nr < R and 0 <= nc < C and (nr, nc) not in seen \\
                        and grid[nr][nc] == '1':
                    seen.add((nr, nc))    # mark when pushing
                    q.append((nr, nc))
        steps += 1
    return seen`,
      javascript: `function bfs(grid, sr, sc) {
  const R = grid.length, C = grid[0].length;
  const seen = new Set([sr + ',' + sc]);
  let q = [[sr, sc]];
  while (q.length) {
    const next = [];                       // one layer of the ripple
    for (const [r, c] of q)
      for (const [dr, dc] of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const nr = r + dr, nc = c + dc, key = nr + ',' + nc;
        if (nr >= 0 && nr < R && nc >= 0 && nc < C &&
            !seen.has(key) && grid[nr][nc] === '1') {
          seen.add(key);                   // mark when pushing
          next.push([nr, nc]);
        }
      }
    q = next;
  }
  return seen;
}`,
    },
    practice: [['Flood Fill', 733, 'flood-fill'], ['Number of Islands', 200, 'number-of-islands'], ['Rotting Oranges', 994, 'rotting-oranges'], ['Binary Tree Level Order Traversal', 102, 'binary-tree-level-order-traversal']],
  },
  {
    id: 'explorer', emoji: '🧭', name: 'Explorer', real: 'DFS / Backtracking', cls: 'map', color: '#D19A2E',
    tagline: 'Go deep down one path, leave breadcrumbs, back up, try the next.',
    analogy: 'Exploring a maze: walk as far as you can, and at a dead end walk back to the last fork and take the other turn. Backtracking = choose → explore → UN-choose. It systematically visits every possible combination, so use it when the question literally asks for all of them (and n is small).',
    kid: 'Ordering pizza: topping 1 — yes or no? Topping 2 — yes or no? Every yes/no path down the tree is one pizza. Walk every path and you list every pizza.',
    signals: ['"Return ALL combinations / subsets / permutations"', '"Generate all valid ..." (parentheses, words)', 'Place pieces with rules (N-Queens, Sudoku)', 'Word search in a grid', 'Small n (≤ 10–20)', 'Trees: paths, depth, "for every node"'],
    notWhen: ['Only the COUNT or the best value is needed and subproblems repeat → Save Points', 'Shortest path → Ripple'],
    think: ['State = (where am I, what have I chosen so far)', 'Base case: reached the end → record a COPY of the path', 'For each choice: choose → recurse → un-choose', 'Prune early when a path can no longer work'],
    cost: { before: '—', after: 'O(2ⁿ) or O(n!) (that IS the answer size)' }, space: 'O(n) depth',
    viz: 'subsets',
    template: {
      python: `def subsets(nums):
    res, path = [], []
    def dfs(i):
        if i == len(nums):
            res.append(path[:])   # copy!
            return
        path.append(nums[i])      # choose
        dfs(i + 1)                # explore
        path.pop()                # un-choose
        dfs(i + 1)                # skip
    dfs(0)
    return res`,
      javascript: `function subsets(nums) {
  const res = [], path = [];
  function dfs(i) {
    if (i === nums.length) { res.push([...path]); return; } // copy!
    path.push(nums[i]);   // choose
    dfs(i + 1);           // explore
    path.pop();           // un-choose
    dfs(i + 1);           // skip
  }
  dfs(0);
  return res;
}`,
    },
    practice: [['Subsets', 78, 'subsets'], ['Permutations', 46, 'permutations'], ['Combination Sum', 39, 'combination-sum'], ['Word Search', 79, 'word-search']],
  },
  {
    id: 'commander', emoji: '🎖️', name: 'Chain of Command', real: 'Tree Recursion (DFS on trees)', cls: 'map', color: '#B02A2A',
    tagline: 'Every node asks its children, combines their answers, and reports up.',
    analogy: 'A general never counts the whole army himself. He asks his two captains for a report; each captain asks their own lieutenants; the reports bubble back up and the general just combines two numbers. In a tree, every node is a little general: solve the EMPTY case, ask the left and right child, combine. Orders (constraints) can also flow DOWN the chain, like "everything under you must be less than 8".',
    kid: 'The boss wants to know how many people work in the company. She asks her two team leads "how many people under you?", they ask their own teams, and the numbers come back up the chain. Nobody counts everyone.',
    signals: ['Binary tree + "depth / height / balanced / diameter"', '"Same tree / symmetric / subtree of another tree"', '"Is it a valid BST?" (pass a range down)', 'Invert / mirror / build a tree', 'Path sums, lowest common ancestor', 'A node\'s answer depends on its subtrees\' answers'],
    notWhen: ['"Level by level" / nearest leaf / minimum depth → Ripple', 'A graph with cycles → Explorer with a visited set', 'Very deep, skewed trees in Python → watch the recursion limit (use an explicit stack)'],
    think: ['Base case: what does an EMPTY tree answer? (0, True, None…)', 'Ask the left child and the right child: trust the recursive call', 'Combine their answers with the current node and return it UP', 'Need info from ancestors? Pass it DOWN as a parameter (like a range)'],
    cost: { before: 'O(n²) re-walking', after: 'O(n)' }, space: 'O(height)',
    viz: 'treedepth',
    template: {
      python: `def solve(node):
    if node is None:              # base case: empty spot
        return 0
    left = solve(node.left)       # ask the left captain
    right = solve(node.right)     # ask the right captain
    return 1 + max(left, right)   # combine, report up`,
      javascript: `function solve(node) {
  if (!node) return 0;              // base case: empty spot
  const left = solve(node.left);    // ask the left captain
  const right = solve(node.right);  // ask the right captain
  return 1 + Math.max(left, right); // combine, report up
}`,
    },
    practice: [['Maximum Depth of Binary Tree', 104, 'maximum-depth-of-binary-tree'], ['Invert Binary Tree', 226, 'invert-binary-tree'], ['Diameter of Binary Tree', 543, 'diameter-of-binary-tree'], ['Validate Binary Search Tree', 98, 'validate-binary-search-tree']],
  },
  {
    id: 'savepoint', emoji: '💾', name: 'Save Points', real: 'Dynamic Programming', cls: 'strategy', color: '#1E8786',
    tagline: 'Never fight the same battle twice. Save the answer, load it later.',
    analogy: 'In a game, once you beat a level you save — you never replay it. DP = brute-force recursion + save points. If your recursion keeps asking the SAME smaller question, store each answer once (a table or memo). Recipe: STATE (what describes a sub-problem) → CHOICES → RECURRENCE → BASE CASES → ORDER.',
    kid: 'How many ways to climb 10 stairs taking 1 or 2 steps? The last hop came from stair 9 or stair 8. So ways(10) = ways(9) + ways(8). Write each answer on a sticky note so you never re-count it.',
    signals: ['"How many ways"', '"Minimum / maximum cost / profit" to reach a goal', '"Can you reach / make / partition" (true/false)', 'Each step: take it or skip it, and it affects later', 'Greedy has a counter-example', 'Your brute-force recursion repeats the same calls'],
    notWhen: ['You must LIST every option → Explorer', 'A simple greedy choice is provably safe → Knife'],
    think: ['STATE: dp[i] means ... (say it in one sentence!)', 'CHOICES: what can the last move be?', 'RECURRENCE: dp[i] from smaller states', 'BASE cases, then fill in an order where smaller is ready first'],
    cost: { before: 'O(2ⁿ)', after: 'O(n) or O(n²)' }, space: 'O(n) → often O(1)',
    viz: 'rob',
    template: {
      python: `def rob(nums):
    # dp[i] = best money using houses 0..i
    prev2, prev1 = 0, 0          # dp[i-2], dp[i-1]
    for x in nums:
        cur = max(prev1,          # skip this house
                  prev2 + x)      # rob it
        prev2, prev1 = prev1, cur
    return prev1`,
      javascript: `function rob(nums) {
  // dp[i] = best money using houses 0..i
  let prev2 = 0, prev1 = 0;      // dp[i-2], dp[i-1]
  for (const x of nums) {
    const cur = Math.max(prev1,   // skip this house
                         prev2 + x); // rob it
    prev2 = prev1; prev1 = cur;
  }
  return prev1;
}`,
    },
    practice: [['Climbing Stairs', 70, 'climbing-stairs'], ['House Robber', 198, 'house-robber'], ['Coin Change', 322, 'coin-change'], ['Longest Increasing Subsequence', 300, 'longest-increasing-subsequence']],
  },
  {
    id: 'wordtree', emoji: '🌳', name: 'Word Tree', real: 'Trie (Prefix Tree)', cls: 'memory', color: '#1E8786',
    tagline: 'Store words letter by letter, so words that start the same share the same path.',
    analogy: 'A skill tree where every branch is a letter. "car", "cat" and "cart" share the path c → a, then split. Asking "does any word start with ca?" means walking down two steps, whether you stored ten words or ten million. Each node also carries a flag: "a whole word ends here".',
    kid: 'Phone autocomplete: type "ca" and it walks to the "c" branch, then the "a" branch. Everything hanging below that point is a suggestion.',
    signals: ['"Starts with" / prefix questions', 'Autocomplete / search suggestions', 'A dictionary of words + many lookups', 'Wildcard search like "b.d" (walk the tree with DFS)', 'Find many words in a grid at once (Word Search II)', '"Replace words with their shortest root"'],
    notWhen: ['Only exact whole-word lookups → Radar (a hash set) is simpler', 'A single string with no dictionary → Scope / Radar'],
    think: ['Node = children (letter → node) + an "end" flag', 'insert: walk the letters, creating missing children; mark end on the last node', 'search: walk the letters; a missing child → false; finally check the end flag', 'startsWith: the same walk, but no end-flag check'],
    cost: { before: 'O(words × L) per query', after: 'O(L) per query' }, space: 'O(total letters)',
    viz: 'trie',
    template: {
      python: `class TrieNode:
    def __init__(self):
        self.children = {}      # letter -> TrieNode
        self.end = False        # does a whole word end here?

class Trie:
    def __init__(self):
        self.root = TrieNode()

    def insert(self, word):
        node = self.root
        for ch in word:
            node = node.children.setdefault(ch, TrieNode())
        node.end = True

    def _walk(self, s):
        node = self.root
        for ch in s:
            if ch not in node.children:
                return None
            node = node.children[ch]
        return node

    def search(self, word):
        node = self._walk(word)
        return node is not None and node.end

    def startsWith(self, prefix):
        return self._walk(prefix) is not None`,
      javascript: `class Trie {
  constructor() { this.root = { kids: {}, end: false }; }

  insert(word) {
    let node = this.root;
    for (const ch of word) node = node.kids[ch] ??= { kids: {}, end: false };
    node.end = true;
  }

  walk(s) {
    let node = this.root;
    for (const ch of s) {
      node = node.kids[ch];
      if (!node) return null;
    }
    return node;
  }

  search(word) { const n = this.walk(word); return !!n && n.end; }
  startsWith(prefix) { return this.walk(prefix) !== null; }
}`,
    },
    practice: [['Implement Trie', 208, 'implement-trie-prefix-tree'], ['Design Add and Search Words', 211, 'design-add-and-search-words-data-structure'], ['Replace Words', 648, 'replace-words'], ['Word Search II', 212, 'word-search-ii']],
  },
  {
    id: 'timeline', emoji: '📅', name: 'Timeline', real: 'Intervals: Sort + Sweep', cls: 'order', color: '#D19A2E',
    tagline: 'Line the intervals up in time, then sweep once and compare each with the last one you kept.',
    analogy: 'Planning a day from a messy pile of appointments: first lay them out on a timeline in start order. After that, an overlap can only happen between NEIGHBORS, so you just compare each appointment with the last one on your schedule. Sorting turns "compare everyone with everyone" (n²) into one sweep.',
    kid: 'Line up your toy trains by the time they leave the station. Now you only need to check whether each train bumps into the one right before it.',
    signals: ['"Intervals" / [start, end] pairs', '"Merge overlapping" / "insert an interval"', '"Minimum number to remove so none overlap"', 'Meetings / rooms / bookings / calendars', '"Minimum arrows / platforms / rooms"', 'Car pooling, ranges on a number line'],
    notWhen: ['Single numbers, not ranges → Knife or Sniper', 'You need range SUMS → Mile Markers', 'How many overlap AT ONCE → also add a 🏆 Leaderboard (heap of end times)'],
    think: ['Sort: by START to merge, by END to keep the most / remove the fewest', 'Keep the last interval you placed', 'Next one starts before the last one ends → overlap → merge it (extend the end) or drop it', 'Otherwise no overlap → place it'],
    cost: { before: 'O(n²)', after: 'O(n log n)' }, space: 'O(n)',
    viz: 'merge',
    template: {
      python: `def merge(intervals):
    intervals.sort(key=lambda x: x[0])     # line them up by start
    out = []
    for start, end in intervals:
        if out and start <= out[-1][1]:    # overlaps the last kept block
            out[-1][1] = max(out[-1][1], end)
        else:
            out.append([start, end])
    return out`,
      javascript: `function merge(intervals) {
  intervals.sort((a, b) => a[0] - b[0]);       // line them up by start
  const out = [];
  for (const [start, end] of intervals) {
    const last = out[out.length - 1];
    if (last && start <= last[1]) last[1] = Math.max(last[1], end); // overlap
    else out.push([start, end]);
  }
  return out;
}`,
    },
    practice: [['Merge Intervals', 56, 'merge-intervals'], ['Insert Interval', 57, 'insert-interval'], ['Non-overlapping Intervals', 435, 'non-overlapping-intervals'], ['Minimum Number of Arrows to Burst Balloons', 452, 'minimum-number-of-arrows-to-burst-balloons']],
  },
  {
    id: 'questchain', emoji: '⛓️', name: 'Quest Chain', real: 'Topological Sort', cls: 'graph', color: '#B02A2A',
    tagline: 'Unlock tasks in dependency order. If you get stuck, the dependencies form a loop.',
    analogy: 'In an RPG some quests stay locked until you finish others. Which can you start right now? The ones with zero locks. Finishing a quest removes one lock from every quest that waited on it. Keep taking zero-lock quests. If quests remain but none has zero locks, they are waiting on each other in a circle, so it is impossible.',
    kid: 'To put on shoes you need socks first. To put on socks you need… nothing! Start with the things that need nothing, cross them off, and see what becomes free next.',
    signals: ['"Prerequisites" / "dependencies" / "must come before"', '"Can you finish all the courses / tasks?"', '"Return a valid order" (course order, build order)', 'A directed graph + "is there a cycle?"', 'Derive an order from comparisons (alien dictionary)'],
    notWhen: ['Undirected connections → Alliance or Explorer', 'Weighted shortest paths → GPS'],
    think: ['Draw arrows before → after; count each node\'s locks (indegree)', 'Queue every node with 0 locks', 'Pop a node into the order; remove one lock from each node it points to; 0 locks → queue it', 'Order has every node → valid. Otherwise → there is a cycle'],
    cost: { before: 'O(n!) orders', after: 'O(V + E)' }, space: 'O(V + E)',
    viz: 'topo',
    template: {
      python: `from collections import deque

def topo_order(n, edges):          # edges: (before, after)
    unlocks = [[] for _ in range(n)]
    locks = [0] * n                 # indegree
    for a, b in edges:
        unlocks[a].append(b)
        locks[b] += 1
    q = deque(i for i in range(n) if locks[i] == 0)
    order = []
    while q:
        node = q.popleft()
        order.append(node)
        for nxt in unlocks[node]:
            locks[nxt] -= 1
            if locks[nxt] == 0:
                q.append(nxt)
    return order if len(order) == n else []   # [] means a cycle`,
      javascript: `function topoOrder(n, edges) {     // edges: [before, after]
  const unlocks = Array.from({ length: n }, () => []);
  const locks = new Array(n).fill(0);  // indegree
  for (const [a, b] of edges) { unlocks[a].push(b); locks[b]++; }
  const q = [];
  for (let i = 0; i < n; i++) if (locks[i] === 0) q.push(i);
  const order = [];
  for (let h = 0; h < q.length; h++) {  // q[h] is the queue front
    const node = q[h];
    order.push(node);
    for (const nxt of unlocks[node]) if (--locks[nxt] === 0) q.push(nxt);
  }
  return order.length === n ? order : []; // [] means a cycle
}`,
    },
    practice: [['Course Schedule', 207, 'course-schedule'], ['Course Schedule II', 210, 'course-schedule-ii'], ['Find Eventual Safe States', 802, 'find-eventual-safe-states'], ['Course Schedule IV', 1462, 'course-schedule-iv']],
  },
  {
    id: 'alliance', emoji: '🤝', name: 'Alliance', real: 'Union-Find (Disjoint Set Union)', cls: 'graph', color: '#D19A2E',
    tagline: 'Merge groups instantly and answer "are we on the same team?" in almost O(1).',
    analogy: 'Every player starts as their own clan, leading only themselves. When two players ally, their clans merge and one leader follows the other. To check whether two players are allies, ask each one "who is your top leader?". Same leader means same team. The shortcut (path compression): after asking, everyone on the way points straight at the top leader, so the next question is instant.',
    kid: 'Kids form teams in the playground. Each team has a captain. "Are Sam and Lee on the same team?" Just ask both of them who their captain is.',
    signals: ['"Connected components" / "number of provinces / groups"', 'Edges arrive one at a time + "are x and y connected?"', '"Redundant connection": which edge closes a loop (undirected)', 'Merging accounts, similar-string groups, a == b equations', 'Kruskal\'s minimum spanning tree'],
    notWhen: ['You need the actual path or a distance → Ripple / GPS', 'Directed dependencies → Quest Chain', 'Groups must SPLIT again (Union-Find can only merge)'],
    think: ['parent[i] = i: everyone leads themselves', 'find(x): follow parents up to the top leader (point everyone on the way at it)', 'union(a, b): same leader → already connected (a loop!); otherwise one leader follows the other', 'Number of groups = number of nodes that are their own leader'],
    cost: { before: 'O(V + E) per question', after: '≈ O(1) per question' }, space: 'O(n)',
    viz: 'unionfind',
    template: {
      python: `class DSU:
    def __init__(self, n):
        self.parent = list(range(n))
        self.size = [1] * n

    def find(self, x):
        while self.parent[x] != x:
            self.parent[x] = self.parent[self.parent[x]]  # path compression
            x = self.parent[x]
        return x

    def union(self, a, b):
        ra, rb = self.find(a), self.find(b)
        if ra == rb:
            return False                 # already allies → this edge closes a loop
        if self.size[ra] < self.size[rb]:
            ra, rb = rb, ra
        self.parent[rb] = ra             # smaller clan joins the bigger one
        self.size[ra] += self.size[rb]
        return True`,
      javascript: `class DSU {
  constructor(n) {
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.size = new Array(n).fill(1);
  }
  find(x) {
    while (this.parent[x] !== x) {
      this.parent[x] = this.parent[this.parent[x]]; // path compression
      x = this.parent[x];
    }
    return x;
  }
  union(a, b) {
    let ra = this.find(a), rb = this.find(b);
    if (ra === rb) return false;            // already allies → closes a loop
    if (this.size[ra] < this.size[rb]) [ra, rb] = [rb, ra];
    this.parent[rb] = ra;                   // smaller clan joins the bigger one
    this.size[ra] += this.size[rb];
    return true;
  }
}`,
    },
    practice: [['Number of Provinces', 547, 'number-of-provinces'], ['Redundant Connection', 684, 'redundant-connection'], ['Accounts Merge', 721, 'accounts-merge'], ['Satisfiability of Equality Equations', 990, 'satisfiability-of-equality-equations']],
  },
  {
    id: 'gps', emoji: '🛰️', name: 'GPS', real: 'Dijkstra (Weighted Shortest Path)', cls: 'graph', color: '#DB6A5E',
    tagline: 'A Ripple ordered by a Leaderboard: always settle the closest place you can reach next.',
    analogy: 'Your GPS keeps a list of places it can reach and how long each takes, and always settles the CLOSEST unsettled place next (a min-heap). Once a place is settled, no cheaper route to it can exist, because every other route already costs more just to get started. This works for any road lengths that are not negative.',
    kid: 'Paint flows through pipes of different lengths. The paint reaches nearby spots first, and the moment it arrives somewhere is the fastest possible time to get there.',
    signals: ['Weighted edges: times, costs, distances', '"Minimum time for a signal to reach every node"', '"Cheapest / shortest path" when roads have different lengths', '"Path with minimum effort / maximum probability"', 'A grid where stepping on cells costs different amounts'],
    notWhen: ['Every edge costs the same → Ripple (plain BFS is simpler and faster)', 'Negative weights → Bellman-Ford', '"At most k stops" limits → Bellman-Ford or BFS by levels'],
    think: ['Push (0, start) onto a min-heap', 'Pop the cheapest (d, node). Already settled? It\'s a stale entry, skip it', 'Settle it: dist[node] = d (the first pop is the fastest)', 'Push (d + w, next) for every unsettled neighbor'],
    cost: { before: 'exponential paths', after: 'O(E log V)' }, space: 'O(V + E)',
    viz: 'dijkstra',
    template: {
      python: `import heapq

def dijkstra(graph, src):          # graph[u] = [(v, w), ...]
    dist = {}
    heap = [(0, src)]
    while heap:
        d, u = heapq.heappop(heap)  # closest unsettled place
        if u in dist:
            continue                # stale entry: already settled
        dist[u] = d                 # first pop = shortest distance
        for v, w in graph[u]:
            if v not in dist:
                heapq.heappush(heap, (d + w, v))
    return dist`,
      javascript: `// JS has no built-in heap. For small graphs (n ≤ ~1000), scanning
// for the closest unsettled node is simple and fast enough: O(V²).
function dijkstra(n, graph, src) {      // graph[u] = [[v, w], ...]
  const dist = new Array(n).fill(Infinity), settled = new Array(n).fill(false);
  dist[src] = 0;
  for (let round = 0; round < n; round++) {
    let u = -1;
    for (let i = 0; i < n; i++)
      if (!settled[i] && (u === -1 || dist[i] < dist[u])) u = i;
    if (dist[u] === Infinity) break;     // everything left is unreachable
    settled[u] = true;                   // closest unsettled → final
    for (const [v, w] of graph[u]) dist[v] = Math.min(dist[v], dist[u] + w);
  }
  return dist;
}`,
    },
    practice: [['Network Delay Time', 743, 'network-delay-time'], ['Path With Minimum Effort', 1631, 'path-with-minimum-effort'], ['Path with Maximum Probability', 1514, 'path-with-maximum-probability'], ['Swim in Rising Water', 778, 'swim-in-rising-water']],
  },
];

DQ.W = Object.fromEntries(DQ.WEAPONS.map((w) => [w.id, w]));

// Constraint size → what speed you can afford → which weapons fit.
DQ.BUDGET = [
  { n: 'n ≤ 10', exp: 1, big: 'O(n!)', ok: ['explorer'], note: 'Every permutation is fine.' },
  { n: 'n ≤ 20', exp: 1.3, big: 'O(2ⁿ)', ok: ['explorer', 'fists'], note: 'Every subset is fine.' },
  { n: 'n ≤ 500', exp: 2.7, big: 'O(n³)', ok: ['savepoint', 'fists'], note: 'Triple loops, interval DP.' },
  { n: 'n ≤ 5,000', exp: 3.7, big: 'O(n²)', ok: ['savepoint', 'fists'], note: 'Double loops, 2D DP.' },
  { n: 'n ≤ 10⁶', exp: 6, big: 'O(n log n) / O(n)', ok: ['radar', 'pincer', 'scope', 'ammo', 'knife', 'timeline', 'leaderboard', 'stack', 'bouncer', 'ripple', 'questchain', 'alliance', 'gps', 'wordtree', 'commander'], note: 'One pass, sort once, or touch each node/edge once.' },
  { n: 'n or value ≤ 10⁹+', exp: 9, big: 'O(log n) / O(1)', ok: ['sniper'], note: 'You cannot even touch every value.' },
];

// The decision tree used on the Mindset page ("Which weapon?").
const ARRAY_BRANCH = {
  q: 'Is the input SORTED — or is the answer a number where "if X works, every bigger X works too"?',
  yes: {
    q: 'Are you hunting for ONE position / value (or the smallest X that works)?',
    yes: { w: 'sniper' },
    no: { w: 'pincer' },
  },
  no: {
    q: 'Is it about a CONTIGUOUS subarray or substring?',
    yes: {
      q: 'Is it "sum equals K" and numbers can be negative?',
      yes: { w: 'ammo', alt: 'radar' },
      no: { w: 'scope' },
    },
    no: {
      q: 'Does it ask "how many ways" or "min/max cost", where a choice now affects later choices?',
      yes: { w: 'savepoint' },
      no: {
        q: 'Does it need "top K", "Kth largest", or repeatedly the smallest/largest item?',
        yes: { w: 'leaderboard' },
        no: {
          q: 'Brackets, nesting, undo — or "next greater / smaller / warmer"?',
          yes: {
            q: 'Is it "next greater / next smaller"?',
            yes: { w: 'bouncer' },
            no: { w: 'stack' },
          },
          no: {
            q: 'Linked list with a cycle, a middle, or "O(1) memory"?',
            yes: { w: 'tortoise' },
            no: {
              q: 'Do you keep asking "have I seen this?" or need to count things?',
              yes: { w: 'radar' },
              no: {
                q: 'Can you make the obvious best move each step and never regret it?',
                yes: { w: 'knife' },
                no: { w: 'fists', note: 'Start with fists, then hunt for the waste — the waste names the weapon.' },
              },
            },
          },
        },
      },
    },
  },
};

const GRAPH_BRANCH = {
  q: 'Must things happen in an ORDER — prerequisites, dependencies, "X before Y"?',
  yes: { w: 'questchain' },
  no: {
    q: 'Do you need the SHORTEST path, fewest steps, or minimum time?',
    yes: {
      q: 'Do edges have DIFFERENT costs (times, weights, distances)?',
      yes: { w: 'gps' },
      no: { w: 'ripple' },
    },
    no: {
      q: 'Are groups merging as edges arrive — "are x and y connected?", "which edge is redundant?"',
      yes: { w: 'alliance', alt: 'explorer' },
      no: { w: 'explorer', alt: 'ripple', note: 'Exploring regions, counting islands, copying a graph: flood it with DFS (or BFS) plus a visited set.' },
    },
  },
};

DQ.CHOOSER = {
  q: 'Does it ask you to list ALL combinations, subsets, permutations or arrangements?',
  yes: { w: 'explorer' },
  no: {
    q: 'Is the input a list of INTERVALS — [start, end] ranges, meetings, bookings?',
    yes: { w: 'timeline' },
    no: {
      q: 'Is there a DICTIONARY of words with prefix / "starts with" / wildcard questions?',
      yes: { w: 'wordtree' },
      no: {
        q: 'Is it a BINARY TREE (each node has a left and right child)?',
        yes: {
          q: 'Does it ask for things LEVEL BY LEVEL, or the shallowest / nearest node?',
          yes: { w: 'ripple' },
          no: { w: 'commander', alt: 'explorer', note: 'Base case → ask both children → combine. Pass constraints down, answers up.' },
        },
        no: {
        q: 'Is it a GRAPH or GRID (nodes connected by edges, cells with neighbors)?',
        yes: GRAPH_BRANCH,
        no: ARRAY_BRANCH,
        },
      },
    },
  },
};
