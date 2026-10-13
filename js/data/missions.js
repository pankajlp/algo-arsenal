// Missions = LeetCode problems taught as a guided thinking session.
// Every mission walks the same Battle Plan, so the ROUTINE becomes automatic:
// understand → solve by hand → fists → find the waste → pick weapon → build → watch → code → break it.
DQ.PHASES = {
  understand: ['🔍', 'Understand'],
  hand: ['✋', 'By hand'],
  brute: ['👊', 'Fists first'],
  waste: ['🔎', 'Find the waste'],
  weapon: ['🎯', 'Pick weapon'],
  build: ['🧱', 'Build the plan'],
  watch: ['▶️', 'Watch it run'],
  code: ['💻', 'Code'],
  edge: ['🧨', 'Break it'],
};

DQ.MISSIONS = [
  // ───────────────────────────── 1. Two Sum
  {
    id: 'two-sum', lc: 1, slug: 'two-sum', title: 'Two Sum', diff: 'Easy', w: 'radar',
    story: 'You are at a party where everyone wears a number badge. You must find TWO people whose badges add up to 9. Do you walk up to every possible pair… or do you carry a notebook?',
    statement: 'Given an array <code>nums</code> and an integer <code>target</code>, return the <b>indices</b> of the two numbers that add up to <code>target</code>. Exactly one answer exists, and you may not use the same element twice.',
    example: 'nums = [2, 7, 11, 15], target = 9  →  [0, 1]',
    steps: [
      { type: 'mcq', phase: 'understand', q: 'Before anything else: what exactly must we RETURN?',
        choices: [
          ['The two numbers themselves, like 2 and 7', false, 'Read again: it says return the <b>indices</b>. Answering a slightly different question is the #1 interview mistake.'],
          ['Their positions, like [0, 1]', true, 'Exactly. Positions, not values.'],
          ['true / false — whether such a pair exists', false, 'That would be a different (easier) problem. We need positions.'],
        ],
        insight: 'Always restate in your own words: <b>INPUT</b> = list + target. <b>OUTPUT</b> = two positions. <b>RULES</b> = exactly one answer, can\'t reuse one element.' },
      { type: 'think', phase: 'hand', q: 'Solve this by hand: <code>nums = [3, 5, 1, 4]</code>, <code>target = 9</code>. Then notice HOW your brain did it.',
        a: '5 + 4 = 9 → <b>[1, 3]</b>. Your brain probably looked at 5 and asked <i>"is there a 4 somewhere?"</i>. That question — <b>"does my partner exist?"</b> — is the entire trick. Your hand-solution almost always contains the algorithm.' },
      { type: 'mcq', phase: 'brute', q: 'Fists first. What is the simplest approach that is <i>guaranteed</i> to work?',
        choices: [
          ['Check every pair (i, j) with two loops', true, 'Yes — dumb, but correct. Always have this in your pocket.'],
          ['Sort the array and hope', false, 'Sorting shuffles positions, and we must return original positions. Not "simplest" either.'],
          ['Try every subset of numbers', false, 'Overkill: there are 2ⁿ subsets, and we only care about pairs.'],
        ],
        insight: 'Two loops → about n²/2 checks. For n = 10,000 that is <b>50 million</b> checks. Correct, but too slow.' },
      { type: 'viz', phase: 'brute', q: 'Watch the fists work. Keep an eye on the <b>checks</b> counter.', viz: 'pairs', input: { nums: '11,15,2,6,13,8,7', target: '9' } },
      { type: 'mcq', phase: 'waste', q: 'Find the waste. When the inner loop runs for some number <code>x</code>, what is it REALLY searching for?',
        choices: [
          ['Any number bigger than x', false, 'Not quite — we need one exact value.'],
          ['Exactly one value: target − x (x\'s partner)', true, 'Yes! We know precisely what we want…'],
          ['The largest number in the array', false, 'No — the partner could be small.'],
        ],
        insight: 'We know the EXACT value we want, yet we scan the whole array to find it — again for every x. <b>"Searching for a specific value over and over"</b> is the waste. Which weapon finds a specific value instantly?' },
      { type: 'weapon', phase: 'weapon', q: 'Pick your weapon: which one answers <i>"have I already seen value Y?"</i> in one step?',
        choices: [
          ['radar', true, 'Radar (hash map). Store value → index as you walk; every partner lookup is O(1).'],
          ['sniper', false, 'Binary search needs sorted data — and sorting destroys the original indices we must return.'],
          ['scope', false, 'A window is for a contiguous stretch. The two numbers can be anywhere.'],
          ['pincer', false, 'Pincer needs a sorted array. Great for Two Sum II, not here.'],
        ],
        insight: 'Signal → weapon: <b>"find a partner / complement"</b> → 📡 Radar.' },
      { type: 'order', phase: 'build', q: 'Build the plan. Tap the steps in the right order.',
        items: ['Create an empty radar: value → index', 'Walk through nums with index i', 'Compute need = target − nums[i]', 'If need is on the radar → return [radar[need], i]', 'Otherwise record nums[i] → i on the radar'],
        insight: 'Why check BEFORE storing? So a number can never pair with itself (e.g. target 6 with a single 3).' },
      { type: 'viz', phase: 'watch', q: 'Watch the radar. Compare the number of steps with the fists.', viz: 'twosum', input: { nums: '11,15,2,6,13,8,7', target: '9' } },
      { type: 'code', phase: 'code', q: 'Here is the plan turned into code — each line maps to a plan step.',
        code: {
          python: `class Solution:
    def twoSum(self, nums, target):
        seen = {}                     # radar: value -> index
        for i, x in enumerate(nums):
            need = target - x
            if need in seen:
                return [seen[need], i]
            seen[x] = i
        return []`,
          javascript: `var twoSum = function (nums, target) {
  const seen = new Map();             // radar: value -> index
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return [];
};`,
        } },
      { type: 'mcq', phase: 'edge', q: 'Try to break it: <code>nums = [3, 3]</code>, <code>target = 6</code>. Does our plan survive?',
        choices: [
          ['Yes → [0, 1]. At i = 1 we find the first 3 already on the radar.', true, 'Right. Because we check before storing, the second 3 finds the first one.'],
          ['No — a map can\'t hold two 3s', false, 'We never need both stored. The first 3 is stored; the second 3 finds it.'],
          ['No — it returns [0, 0]', false, 'At i = 0 the radar is still empty, so 3 can\'t match itself.'],
        ],
        insight: 'Edge cases to always try: duplicates, negatives, smallest possible input.' },
    ],
    takeaway: 'When you catch yourself <b>searching for a specific value again and again</b>, put things on the 📡 Radar.',
    transfer: [['Contains Duplicate', 217, 'contains-duplicate', 'radar'], ['Two Sum II (sorted)', 167, 'two-sum-ii-input-array-is-sorted', 'pincer'], ['3Sum', 15, '3sum', 'pincer'], ['Group Anagrams', 49, 'group-anagrams', 'radar']],
  },

  // ───────────────────────────── 2. Valid Parentheses
  {
    id: 'valid-parentheses', lc: 20, slug: 'valid-parentheses', title: 'Valid Parentheses', diff: 'Easy', w: 'stack',
    story: 'Russian nesting dolls: you can only close the doll you opened MOST RECENTLY. Brackets work exactly the same way.',
    statement: 'Given a string of only <code>()[]{}</code>, decide if it is valid: every opening bracket is closed by the same type, in the correct order.',
    example: '"()[]{}" → true    "(]" → false    "([)]" → false    "{[]}" → true',
    steps: [
      { type: 'mcq', phase: 'understand', q: 'Which string is VALID?',
        choices: [
          ['([)]', false, '"(" opens, then "[" opens. ")" tries to close "(" — but "[" is still open inside it. Crossed wires!'],
          ['{[]}', true, 'Yes: [ ] closes inside { }, then } closes. Perfect nesting.'],
          ['((', false, 'Never closed. Valid means everything is closed.'],
        ],
        insight: 'Counting is not enough: "([)]" has one of each, but the ORDER is wrong.' },
      { type: 'think', phase: 'hand', q: 'Check <code>{[()]}</code> by hand. When you meet a closing bracket, which opener MUST it match?',
        a: 'Always the <b>most recent opener that is still unmatched</b>. ")" matches the "(" right before it, then "]" matches "[", then "}" matches "{".' },
      { type: 'mcq', phase: 'brute', q: 'Fists: keep deleting "()", "[]" and "{}" pairs until nothing changes. How slow is that?',
        choices: [
          ['O(n)', false, 'Each pass is O(n), and you may need many passes.'],
          ['O(n²) — up to n/2 passes, each scanning the string', true, 'Yes. Correct but it re-reads the string again and again.'],
          ['O(log n)', false, 'No — we can\'t even read the string in log n.'],
        ],
        insight: 'Brute works, but it forgets everything between passes.' },
      { type: 'think', phase: 'waste', q: 'What single piece of information do we keep needing while reading left to right?',
        a: '"<b>The most recent unmatched opener.</b>" Last thing in, first thing out. That is literally the definition of a <b>stack</b>.' },
      { type: 'weapon', phase: 'weapon', q: 'Pick your weapon.',
        choices: [
          ['stack', true, 'Push openers, pop on closers. The top is always "the most recent unmatched opener".'],
          ['radar', false, 'Counting opens/closes misses ORDER: ")(" has equal counts but is invalid.'],
          ['scope', false, 'No window condition here — nesting is the issue.'],
          ['leaderboard', false, 'We don\'t need smallest/largest — we need most RECENT.'],
        ],
        insight: 'Signal → weapon: <b>nesting / matching / "most recent"</b> → 🥞 Stack.' },
      { type: 'order', phase: 'build', q: 'Build the plan.',
        items: ['Make an empty stack', 'For each char: if it is an opener → push it', 'If it is a closer and the stack is empty → invalid', 'Pop the top; if it is not the matching opener → invalid', 'After the loop: valid only if the stack is empty'] },
      { type: 'viz', phase: 'watch', q: 'Watch the plates stack up. Try your own input too, e.g. <code>([)]</code>.', viz: 'stack', input: { s: '{[()]}(' } },
      { type: 'code', phase: 'code', q: 'Plan → code.',
        code: {
          python: `class Solution:
    def isValid(self, s):
        match = {')': '(', ']': '[', '}': '{'}
        stack = []
        for ch in s:
            if ch in '([{':
                stack.append(ch)
            else:
                if not stack or stack.pop() != match[ch]:
                    return False
        return not stack`,
          javascript: `var isValid = function (s) {
  const match = { ')': '(', ']': '[', '}': '{' };
  const stack = [];
  for (const ch of s) {
    if ('([{'.includes(ch)) stack.push(ch);
    else if (!stack.length || stack.pop() !== match[ch]) return false;
  }
  return stack.length === 0;
};`,
        } },
      { type: 'mcq', phase: 'edge', q: 'Input <code>"(("</code>: the loop never fails midway. What catches it?',
        choices: [
          ['The final "is the stack empty?" check', true, 'Yes — forgetting that check is the classic bug.'],
          ['Nothing — it returns true', false, 'Only if you forgot the final check. That is exactly the bug edge cases expose.'],
          ['The pop on an empty stack', false, 'There are no closers, so we never pop.'],
        ] },
    ],
    takeaway: '<b>Most recent unfinished thing must be finished first</b> → 🥞 Stack.',
    transfer: [['Min Stack', 155, 'min-stack', 'stack'], ['Evaluate Reverse Polish Notation', 150, 'evaluate-reverse-polish-notation', 'stack'], ['Decode String', 394, 'decode-string', 'stack'], ['Daily Temperatures', 739, 'daily-temperatures', 'bouncer']],
  },

  // ───────────────────────────── 3. Best Time to Buy and Sell Stock
  {
    id: 'stock', lc: 121, slug: 'best-time-to-buy-and-sell-stock', title: 'Best Time to Buy and Sell Stock', diff: 'Easy', w: 'knife',
    story: 'You found a time machine that shows next week\'s prices. You may buy ONE share on one day and sell it on a LATER day. Max profit?',
    statement: 'Given <code>prices[i]</code> = price on day i, return the maximum profit from one buy followed by one later sell. If no profit is possible, return 0.',
    example: 'prices = [7, 1, 5, 3, 6, 4]  →  5   (buy at 1, sell at 6)',
    steps: [
      { type: 'mcq', phase: 'understand', q: 'With <code>[7, 1, 5, 3, 6, 4]</code>, which move is ILLEGAL?',
        choices: [
          ['Buy on day 1 (price 1), sell on day 4 (price 6)', false, 'That is legal — and it is the best one!'],
          ['Buy on day 4 (price 6), sell on day 1 (price 1)', true, 'Right: you can\'t sell before you buy. Time only moves forward.'],
          ['Don\'t trade at all', false, 'Legal — profit 0.'],
        ],
        insight: 'Sell comes AFTER buy → we\'ll walk left to right through time.' },
      { type: 'think', phase: 'hand', q: 'Find the best profit by hand. Then answer: <i>if I sell on a given day, which buy day is best?</i>',
        a: 'Buy at 1, sell at 6 → <b>5</b>. For ANY selling day, the best buy is simply <b>the cheapest day before it</b>.' },
      { type: 'mcq', phase: 'brute', q: 'Fists: try every (buy, sell) pair. Cost?',
        choices: [['O(n)', false, 'Two nested loops can\'t be O(n).'], ['O(n²)', true, 'Every pair → n²/2. Too slow for 10⁵ days.'], ['O(2ⁿ)', false, 'Only pairs, not subsets.']] },
      { type: 'think', phase: 'waste', q: 'For selling day j, brute force re-scans every earlier day to find the minimum. But we JUST scanned most of those for day j − 1! What can we carry along instead?',
        a: 'One variable: <b>"cheapest price so far"</b>. Update it as you walk. No re-scanning ever.' },
      { type: 'weapon', phase: 'weapon', q: 'Pick your weapon.',
        choices: [
          ['knife', true, 'Greedy: each day make the locally best decisions (is selling today the best ever? is today the cheapest buy?). Neither choice can hurt later.'],
          ['savepoint', false, 'You CAN frame it as DP, but the whole "table" is one number. The knife is simpler.'],
          ['sniper', false, 'Prices aren\'t sorted and there\'s no yes/no line.'],
          ['explorer', false, 'Listing every pair = brute force.'],
        ],
        insight: 'Signal → weapon: <b>a running "best so far" decides everything</b> → 🔪 Knife.' },
      { type: 'order', phase: 'build', q: 'Build the plan.',
        items: ['minPrice = ∞, best = 0', 'For each price p (left to right)', 'best = max(best, p − minPrice)  ← sell today?', 'minPrice = min(minPrice, p)  ← cheapest buy so far?', 'Return best'] },
      { type: 'viz', phase: 'watch', q: 'Watch the knife walk through time.', viz: 'stock', input: { prices: '7,1,5,3,6,4' } },
      { type: 'code', phase: 'code', q: 'Plan → code.',
        code: {
          python: `class Solution:
    def maxProfit(self, prices):
        min_price, best = float('inf'), 0
        for p in prices:
            best = max(best, p - min_price)
            min_price = min(min_price, p)
        return best`,
          javascript: `var maxProfit = function (prices) {
  let minPrice = Infinity, best = 0;
  for (const p of prices) {
    best = Math.max(best, p - minPrice);
    minPrice = Math.min(minPrice, p);
  }
  return best;
};`,
        } },
      { type: 'mcq', phase: 'edge', q: 'Prices only fall: <code>[7, 6, 4, 3, 1]</code>. What do we return?',
        choices: [['0 — never trade', true, 'best starts at 0 and never goes up. Exactly right.'], ['−1', false, 'We\'d rather not trade than lose money.'], ['6', false, 'That would need selling before buying.']] },
    ],
    takeaway: 'If the best answer for "today" only needs <b>one remembered number from the past</b>, carry it — 🔪 Knife.',
    transfer: [['Maximum Subarray (Kadane)', 53, 'maximum-subarray', 'knife'], ['Best Time to Buy and Sell Stock II', 122, 'best-time-to-buy-and-sell-stock-ii', 'knife'], ['Maximum Product Subarray', 152, 'maximum-product-subarray', 'savepoint']],
  },

  // ───────────────────────────── 4. Two Sum II
  {
    id: 'two-sum-ii', lc: 167, slug: 'two-sum-ii-input-array-is-sorted', title: 'Two Sum II – Sorted Input', diff: 'Medium', w: 'pincer',
    story: 'Kids stand in a line from shortest to tallest. Find two whose heights add up to the target — and you have no notebook (O(1) memory).',
    statement: 'Given a 1-indexed array <code>numbers</code> sorted in non-decreasing order, return the indices (1-based) of two numbers adding up to <code>target</code>. Use only constant extra space.',
    example: 'numbers = [1, 3, 4, 6, 8, 11], target = 10  →  [3, 4]',
    steps: [
      { type: 'mcq', phase: 'understand', q: 'What is the BIG difference from the original Two Sum?',
        choices: [
          ['The array is sorted (and we must use O(1) extra space)', true, 'Yes. A new property is a new superpower — "sorted" is one of the loudest signals in DSA.'],
          ['There are no negative numbers', false, 'Nothing says that.'],
          ['There can be many answers', false, 'Still exactly one answer.'],
        ] },
      { type: 'think', phase: 'hand', q: '<code>[1, 3, 4, 6, 8, 11]</code>, target 10. Start with smallest + largest: 1 + 11 = 12. Too big. Which number can you throw away FOREVER, and why?',
        a: 'Throw away <b>11</b>. Even with the smallest number (1), 11 makes 12 > 10. Every other partner is bigger, so 11 can <b>never</b> be in the answer. One comparison eliminated one candidate for good.' },
      { type: 'weapon', phase: 'weapon', q: 'Radar would work, but it uses O(n) memory, which is banned here. Which weapon exploits "sorted" with two markers and no memory?',
        choices: [
          ['pincer', true, 'Two pointers from both ends; each step eliminates one number.'],
          ['radar', false, 'Works, but needs O(n) extra memory — not allowed.'],
          ['sniper', false, 'Binary-searching each partner is O(n log n). Valid, but pincer is O(n) and simpler.'],
          ['scope', false, 'A window moves both ends the same direction; here they move toward each other.'],
        ],
        insight: 'Signal → weapon: <b>sorted + pair + O(1) space</b> → 🗜️ Pincer.' },
      { type: 'mcq', phase: 'build', q: 'The current sum is LESS than target. Which pointer moves?',
        choices: [
          ['Move L right — we need a bigger number', true, 'Yes. nums[L] is too small even with the biggest remaining partner, so it\'s useless.'],
          ['Move R left', false, 'That makes the sum even smaller.'],
          ['Move both', false, 'You might skip the answer.'],
        ],
        insight: 'Too small → L++. Too big → R−−. Equal → done.' },
      { type: 'order', phase: 'build', q: 'Build the plan.',
        items: ['L = 0, R = last index', 'While L < R: s = nums[L] + nums[R]', 'If s == target → return [L+1, R+1]', 'If s < target → L++ (need bigger)', 'Else → R−− (need smaller)'] },
      { type: 'viz', phase: 'watch', q: 'Watch the pincer squeeze.', viz: 'pincer', input: { nums: '1,3,4,6,8,11', target: '10' } },
      { type: 'code', phase: 'code', q: 'Plan → code.',
        code: {
          python: `class Solution:
    def twoSum(self, numbers, target):
        L, R = 0, len(numbers) - 1
        while L < R:
            s = numbers[L] + numbers[R]
            if s == target:
                return [L + 1, R + 1]
            if s < target:
                L += 1
            else:
                R -= 1`,
          javascript: `var twoSum = function (numbers, target) {
  let L = 0, R = numbers.length - 1;
  while (L < R) {
    const s = numbers[L] + numbers[R];
    if (s === target) return [L + 1, R + 1];
    if (s < target) L++;
    else R--;
  }
};`,
        } },
      { type: 'mcq', phase: 'edge', q: 'Why can\'t this ever skip the correct pair?',
        choices: [
          ['Every move removes a number that cannot be in ANY valid pair', true, 'That\'s the proof. Always ask "why is what I dropped useless?"'],
          ['Because we check all pairs anyway', false, 'We check only n pairs, not all n².'],
          ['Luck', false, 'Never trust luck in an interview 🙂'],
        ] },
    ],
    takeaway: '<b>Sorted + pair/partner</b> → squeeze with the 🗜️ Pincer.',
    transfer: [['3Sum', 15, '3sum', 'pincer'], ['Container With Most Water', 11, 'container-with-most-water', 'pincer'], ['Valid Palindrome', 125, 'valid-palindrome', 'pincer']],
  },

  // ───────────────────────────── 5. Longest Substring Without Repeating
  {
    id: 'longest-substring', lc: 3, slug: 'longest-substring-without-repeating-characters', title: 'Longest Substring Without Repeating Characters', diff: 'Medium', w: 'scope',
    story: 'A caterpillar crawls along a branch of letters. Its stomach can\'t hold the same letter twice. What\'s the longest it can ever be?',
    statement: 'Given a string <code>s</code>, return the length of the longest <b>substring</b> without repeating characters.',
    example: '"abcabcbb" → 3 ("abc")    "pwwkew" → 3 ("wke")',
    steps: [
      { type: 'mcq', phase: 'understand', q: 'For <code>"pwwkew"</code>, which is a valid substring without repeats?',
        choices: [
          ['"pwke"', false, 'That skips a letter — it\'s a subsequence. A SUBSTRING must be contiguous.'],
          ['"wke"', true, 'Contiguous and no repeats.'],
          ['"pww"', false, 'Has two w\'s.'],
        ],
        insight: '"Substring / subarray" = <b>contiguous</b>. That one word is a huge signal.' },
      { type: 'think', phase: 'hand', q: 'Find the longest for <code>"abcabcbb"</code> by hand. When you hit a repeat, did you start over from scratch?',
        a: '"abc" → 3. When the second "a" arrived you didn\'t restart — you just <b>dropped letters from the left</b> until the old "a" was gone, and kept going.' },
      { type: 'mcq', phase: 'brute', q: 'Fists: check every substring for repeats. Cost?',
        choices: [['O(n³) — n² substrings × n to check each', true, 'Yes. Painful.'], ['O(n)', false, 'There are already n² substrings.'], ['O(log n)', false, 'Can\'t even read the string.']] },
      { type: 'think', phase: 'waste', q: 'After checking "abc", brute force restarts at "b" and re-checks "bc" — which we already KNOW is clean. What\'s the waste, and how do we avoid it?',
        a: 'We throw away a window we already know is valid. Instead <b>keep the window</b>: extend the right end; only shrink the left end while there is a duplicate. Both ends only move forward → each letter enters once and leaves once.' },
      { type: 'weapon', phase: 'weapon', q: 'Pick your weapon.',
        choices: [
          ['scope', true, 'Sliding window — exactly the caterpillar.'],
          ['pincer', false, 'Pincer pointers move toward each other. Here both move right.'],
          ['radar', false, 'We DO use a set inside the window to spot repeats — but the core idea is the window.'],
          ['savepoint', false, 'No overlapping sub-problems to save.'],
        ],
        insight: 'Signal → weapon: <b>longest contiguous ___ such that ___</b> → 🔭 Scope.' },
      { type: 'order', phase: 'build', q: 'Build the plan.',
        items: ['left = 0, seen = empty set, best = 0', 'For right from 0 to the end', 'While s[right] is in seen: remove s[left], left++', 'Add s[right] to seen', 'best = max(best, right − left + 1)'] },
      { type: 'viz', phase: 'watch', q: 'Watch the caterpillar.', viz: 'window', input: { s: 'abcabcbb' } },
      { type: 'code', phase: 'code', q: 'Plan → code.',
        code: {
          python: `class Solution:
    def lengthOfLongestSubstring(self, s):
        seen = set()
        left = best = 0
        for right, ch in enumerate(s):
            while ch in seen:
                seen.remove(s[left])
                left += 1
            seen.add(ch)
            best = max(best, right - left + 1)
        return best`,
          javascript: `var lengthOfLongestSubstring = function (s) {
  const seen = new Set();
  let left = 0, best = 0;
  for (let right = 0; right < s.length; right++) {
    while (seen.has(s[right])) seen.delete(s[left++]);
    seen.add(s[right]);
    best = Math.max(best, right - left + 1);
  }
  return best;
};`,
        } },
      { type: 'mcq', phase: 'edge', q: 'Empty string <code>""</code>. What do we return?',
        choices: [['0', true, 'The loop never runs, best stays 0.'], ['1', false, 'There are no characters.'], ['Error', false, 'Our code handles it naturally.']] },
    ],
    takeaway: '<b>Contiguous + longest/shortest + a rule</b> → slide the 🔭 Scope.',
    transfer: [['Longest Repeating Character Replacement', 424, 'longest-repeating-character-replacement', 'scope'], ['Minimum Window Substring', 76, 'minimum-window-substring', 'scope'], ['Fruit Into Baskets', 904, 'fruit-into-baskets', 'scope']],
  },

  // ───────────────────────────── 6. Koko Eating Bananas
  {
    id: 'koko', lc: 875, slug: 'koko-eating-bananas', title: 'Koko Eating Bananas', diff: 'Medium', w: 'sniper',
    story: 'Koko the gorilla has piles of bananas and the guards return in h hours. Each hour she picks ONE pile and eats up to k bananas from it. What is the SLOWEST speed k that still finishes in time?',
    statement: 'Given <code>piles</code> and hours <code>h</code>, return the minimum integer speed <code>k</code> such that Koko eats all bananas within h hours. Each hour she eats from one pile only (if a pile has fewer than k, she finishes it and waits).',
    example: 'piles = [3, 6, 7, 11], h = 8  →  4',
    steps: [
      { type: 'mcq', phase: 'understand', q: 'At speed 4, how many hours does the pile of 7 take?',
        choices: [['1.75', false, 'She eats from one pile per hour; leftover time is wasted.'], ['2 — round UP, because she can\'t switch piles mid-hour', true, 'Exactly: hours = ceil(pile / k).'], ['1', false, 'She only eats 4 per hour.']],
        insight: 'hours(k) = Σ ceil(pile / k). Turning a story into a formula is half the battle.' },
      { type: 'think', phase: 'hand', q: 'Compute total hours at speed 4, then at speed 3, for <code>[3, 6, 7, 11]</code>, h = 8.',
        a: 'Speed 4: 1 + 2 + 2 + 3 = <b>8 ≤ 8 ✓</b>. Speed 3: 1 + 2 + 3 + 4 = <b>10 > 8 ✗</b>. So the answer is 4.' },
      { type: 'mcq', phase: 'brute', q: 'Fists: try speed 1, 2, 3 … until one works. A pile can hold 10⁹ bananas. Problem?',
        choices: [['Up to 10⁹ speeds × n piles — far too slow', true, 'Right. We can\'t afford to touch every speed.'], ['It\'s fine', false, '10⁹ × 10⁴ = 10¹³ operations. Hours of runtime.'], ['It might give the wrong answer', false, 'It\'s correct — just slow.']] },
      { type: 'mcq', phase: 'waste', q: 'Key question: if speed 4 works, does speed 5 work?',
        choices: [['Yes — eating faster never makes you later', true, 'So the speeds look like ✗ ✗ ✗ ✓ ✓ ✓ ✓ …'], ['Not necessarily', false, 'Faster can only reduce each ceil(pile/k).'], ['Only if h is even', false, 'h has nothing to do with it.']],
        insight: 'Speeds form a <b>sorted yes/no line</b>: ✗✗✗✓✓✓. We want the FIRST ✓. Trying them one by one is the waste.' },
      { type: 'weapon', phase: 'weapon', q: 'Pick your weapon.',
        choices: [
          ['sniper', true, 'Binary search — not over an array, but over the ANSWER (speeds 1..max pile).'],
          ['pincer', false, 'There\'s no pair to find.'],
          ['knife', false, 'No obvious "best move each step".'],
          ['savepoint', false, 'No overlapping sub-problems.'],
        ],
        insight: 'Signal → weapon: <b>"minimum X such that it works" + bigger X always works</b> → 🎯 Sniper on the answer.' },
      { type: 'order', phase: 'build', q: 'Build the plan.',
        items: ['lo = 1, hi = max(piles)', 'While lo < hi: mid = (lo + hi) // 2', 'If Koko finishes at speed mid → hi = mid', 'Else → lo = mid + 1', 'Return lo'] },
      { type: 'viz', phase: 'watch', q: 'Watch the sniper take shots at speeds. Green = works, red = too slow.', viz: 'koko', input: { piles: '3,6,7,11', h: '8' } },
      { type: 'code', phase: 'code', q: 'Plan → code.',
        code: {
          python: `class Solution:
    def minEatingSpeed(self, piles, h):
        def ok(k):
            return sum((p + k - 1) // k for p in piles) <= h
        lo, hi = 1, max(piles)
        while lo < hi:
            mid = (lo + hi) // 2
            if ok(mid):
                hi = mid
            else:
                lo = mid + 1
        return lo`,
          javascript: `var minEatingSpeed = function (piles, h) {
  const ok = (k) => piles.reduce((t, p) => t + Math.ceil(p / k), 0) <= h;
  let lo = 1, hi = Math.max(...piles);
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (ok(mid)) hi = mid;
    else lo = mid + 1;
  }
  return lo;
};`,
        } },
      { type: 'mcq', phase: 'edge', q: 'When mid works, why <code>hi = mid</code> and not <code>hi = mid − 1</code>?',
        choices: [['mid itself might be the answer — don\'t throw it away', true, 'Yes. "First ✓" template: keep mid when it works.'], ['It makes the loop faster', false, 'It\'s about correctness, not speed.'], ['No reason', false, 'With mid − 1 you could skip the true answer.']] },
    ],
    takeaway: '<b>"Find the minimum/maximum X that works"</b> + monotonic → 🎯 binary search the ANSWER.',
    transfer: [['Capacity To Ship Packages Within D Days', 1011, 'capacity-to-ship-packages-within-d-days', 'sniper'], ['Split Array Largest Sum', 410, 'split-array-largest-sum', 'sniper'], ['Minimum Number of Days to Make m Bouquets', 1482, 'minimum-number-of-days-to-make-m-bouquets', 'sniper'], ['Sqrt(x)', 69, 'sqrtx', 'sniper']],
  },

  // ───────────────────────────── 7. Climbing Stairs
  {
    id: 'climbing-stairs', lc: 70, slug: 'climbing-stairs', title: 'Climbing Stairs', diff: 'Easy', w: 'savepoint',
    story: 'Every move you hop up 1 stair or 2 stairs. How many different hop-sequences reach the top stair n?',
    statement: 'You are climbing a staircase with <code>n</code> steps. Each time you can climb 1 or 2 steps. In how many distinct ways can you reach the top?',
    example: 'n = 3  →  3   (1+1+1, 1+2, 2+1)',
    steps: [
      { type: 'mcq', phase: 'understand', q: 'n = 3. Which list contains ALL the ways?',
        choices: [['1+1+1, 1+2, 2+1', true, 'Yes — and order matters: 1+2 ≠ 2+1.'], ['1+1+1, 1+2', false, '2+1 is a different sequence.'], ['1+2, 2+1', false, 'Don\'t forget three single hops.']] },
      { type: 'think', phase: 'hand', q: 'Think about the LAST hop onto stair 4. Where could you have been standing just before it?',
        a: 'On stair 3 (then hop 1) or on stair 2 (then hop 2). So <b>ways(4) = ways(3) + ways(2)</b>. The big question is answered by smaller versions of itself!' },
      { type: 'mcq', phase: 'brute', q: 'Fists: plain recursion <code>ways(n) = ways(n−1) + ways(n−2)</code>. For n = 45, what goes wrong?',
        choices: [['It recomputes the same stairs exponentially many times (~2ⁿ calls)', true, 'Yes — about a billion calls for n = 45.'], ['Wrong answer', false, 'The formula is right; only the speed is wrong.'], ['Nothing', false, 'Try it — it will time out.']] },
      { type: 'think', phase: 'waste', q: 'Draw the call tree for ways(5). How many times does it compute ways(3)? And ways(2)?',
        a: 'ways(3) twice, ways(2) three times — and it explodes as n grows. <b>The same question asked again and again</b> is the waste. Save each answer the first time, load it later.' },
      { type: 'weapon', phase: 'weapon', q: 'Pick your weapon.',
        choices: [
          ['savepoint', true, 'Dynamic programming: recursion + save points.'],
          ['explorer', false, 'Exploring every path IS the brute force. We need a count, not the paths.'],
          ['knife', false, 'There\'s no "best move" — we count all of them.'],
          ['radar', false, 'A memo is technically a hash map — but the thinking tool is DP.'],
        ],
        insight: 'Signal → weapon: <b>"how many ways" + repeated sub-problems</b> → 💾 Save Points.' },
      { type: 'order', phase: 'build', q: 'Build the DP recipe in order.',
        items: ['STATE: dp[i] = number of ways to reach stair i', 'CHOICES: the last hop was 1 or 2', 'RECURRENCE: dp[i] = dp[i−1] + dp[i−2]', 'BASE: dp[0] = 1, dp[1] = 1', 'Fill i = 2..n, return dp[n]'] },
      { type: 'viz', phase: 'watch', q: 'Watch the save points fill up.', viz: 'stairs', input: { n: '7' } },
      { type: 'code', phase: 'code', q: 'Plan → code (only two variables needed!).',
        code: {
          python: `class Solution:
    def climbStairs(self, n):
        a, b = 1, 1          # dp[i-2], dp[i-1]
        for _ in range(2, n + 1):
            a, b = b, a + b
        return b`,
          javascript: `var climbStairs = function (n) {
  let a = 1, b = 1;          // dp[i-2], dp[i-1]
  for (let i = 2; i <= n; i++) [a, b] = [b, a + b];
  return b;
};`,
        } },
      { type: 'mcq', phase: 'edge', q: 'dp[i] only looks back 2 steps. Do we need the whole array?',
        choices: [['No — two variables, O(1) space', true, 'Classic DP space trick.'], ['Yes, always', false, 'Only keep what the recurrence reads.'], ['We need a 2D table', false, 'One dimension is enough.']] },
    ],
    takeaway: '<b>The answer for n is built from answers for smaller n</b>, and they repeat → 💾 Save Points.',
    transfer: [['Min Cost Climbing Stairs', 746, 'min-cost-climbing-stairs', 'savepoint'], ['House Robber', 198, 'house-robber', 'savepoint'], ['Coin Change', 322, 'coin-change', 'savepoint'], ['Decode Ways', 91, 'decode-ways', 'savepoint']],
  },

  // ───────────────────────────── 8. House Robber
  {
    id: 'house-robber', lc: 198, slug: 'house-robber', title: 'House Robber', diff: 'Medium', w: 'savepoint',
    story: 'A sneaky raccoon raids a street of houses full of snacks. If it raids two NEIGHBORING houses, the alarm rings. Max snacks?',
    statement: 'Given <code>nums[i]</code> = money in house i, return the maximum you can rob without robbing two adjacent houses.',
    example: 'nums = [2, 7, 9, 3, 1]  →  12   (2 + 9 + 1)',
    steps: [
      { type: 'mcq', phase: 'understand', q: '<code>[2, 7, 9, 3, 1]</code>: which plan is ILLEGAL?',
        choices: [['Rob 2, 9, 1', false, 'Houses 0, 2, 4 — no neighbors. Legal (and best!).'], ['Rob 7, 3', false, 'Houses 1 and 3 — legal.'], ['Rob 7, 9', true, 'Houses 1 and 2 are neighbors → alarm!']] },
      { type: 'mcq', phase: 'brute', q: 'Try the knife first: "always grab the biggest house still allowed". On <code>[5, 9, 5]</code> what happens?',
        choices: [['Greedy grabs 9 → total 9, but 5 + 5 = 10 is better', true, 'Greedy fails! Taking 9 blocked BOTH 5s.'], ['Greedy gets 10', false, 'It grabs 9 first, which blocks both neighbors.'], ['Greedy always works here', false, 'One counter-example kills a greedy idea.']],
        insight: 'The knife fails when <b>a choice now blocks better choices later</b>. That\'s exactly when you switch to Save Points.' },
      { type: 'think', phase: 'hand', q: 'Stand at house i. What are your ONLY two options, and what does each one give?',
        a: '<b>Skip it</b> → you keep the best from houses 0..i−1. <b>Rob it</b> → nums[i] + the best from houses 0..i−2. Take the max. Every decision depends only on two earlier answers.' },
      { type: 'mcq', phase: 'waste', q: 'Fists: try every legal subset of houses. Cost?',
        choices: [['O(2ⁿ)', true, 'Exponential — and the same "best from houses 0..j" is recomputed constantly.'], ['O(n)', false, 'Subsets are exponential.'], ['O(n²)', false, 'Even worse than that.']] },
      { type: 'weapon', phase: 'weapon', q: 'Pick your weapon.',
        choices: [['savepoint', true, 'DP: dp[i] from dp[i−1] and dp[i−2].'], ['knife', false, 'We just proved it fails.'], ['scope', false, 'The robbed houses aren\'t contiguous.'], ['explorer', false, 'Listing all plans = brute force.']],
        insight: 'Signal → weapon: <b>max total + "take it or skip it" + choices interfere</b> → 💾 Save Points.' },
      { type: 'order', phase: 'build', q: 'Build the DP recipe.',
        items: ['STATE: dp[i] = most money from houses 0..i', 'CHOICE A (skip i): dp[i−1]', 'CHOICE B (rob i): dp[i−2] + nums[i]', 'RECURRENCE: dp[i] = max(A, B)', 'BASE: dp[0] = nums[0], dp[1] = max(nums[0], nums[1])'] },
      { type: 'viz', phase: 'watch', q: 'Watch each house decide: skip or rob?', viz: 'rob', input: { nums: '2,7,9,3,1' } },
      { type: 'code', phase: 'code', q: 'Plan → code.',
        code: {
          python: `class Solution:
    def rob(self, nums):
        prev2, prev1 = 0, 0          # dp[i-2], dp[i-1]
        for x in nums:
            prev2, prev1 = prev1, max(prev1, prev2 + x)
        return prev1`,
          javascript: `var rob = function (nums) {
  let prev2 = 0, prev1 = 0;      // dp[i-2], dp[i-1]
  for (const x of nums) [prev2, prev1] = [prev1, Math.max(prev1, prev2 + x)];
  return prev1;
};`,
        } },
      { type: 'mcq', phase: 'edge', q: 'Only one house: <code>[4]</code>?',
        choices: [['4', true, 'Starting prev2 = prev1 = 0 handles this without special cases.'], ['0', false, 'Rob the only house!'], ['Crash', false, 'Only if you index dp[1] blindly — the two-variable version is safe.']] },
    ],
    takeaway: 'When <b>greedy has a counter-example</b> and choices affect each other → 💾 Save Points.',
    transfer: [['House Robber II', 213, 'house-robber-ii', 'savepoint'], ['Delete and Earn', 740, 'delete-and-earn', 'savepoint'], ['Coin Change', 322, 'coin-change', 'savepoint']],
  },

  // ───────────────────────────── 9. Number of Islands
  {
    id: 'islands', lc: 200, slug: 'number-of-islands', title: 'Number of Islands', diff: 'Medium', w: 'ripple',
    story: 'You have a map of land (1) and water (0). Pour a bucket of paint on any land cell — it floods across the whole island. How many buckets do you need?',
    statement: 'Given an m × n grid of <code>"1"</code> (land) and <code>"0"</code> (water), return the number of islands. Land connects up/down/left/right.',
    example: '11000\n11000\n00100\n00011   →  3',
    steps: [
      { type: 'mcq', phase: 'understand', q: 'Are two diagonal land cells connected?',
        choices: [['No — only up, down, left, right', true, 'Right. Always check which neighbors count.'], ['Yes', false, 'Read again: horizontally or vertically only.'], ['Only at the edges', false, 'No special rule at edges.']] },
      { type: 'think', phase: 'hand', q: 'Count the islands in the example grid by eye. What did your eyes do so they didn\'t count one island twice?',
        a: '3 islands. You found land you hadn\'t counted, said "+1", then mentally <b>painted the whole connected blob</b> so you would skip it later.' },
      { type: 'mcq', phase: 'waste', q: 'What goes wrong if you just count every land cell?',
        choices: [['You count the same island once per land cell', true, 'Yes — we need to "consume" a whole island at once.'], ['Nothing', false, 'The first island has 4 cells, so you\'d count it 4 times.'], ['You miss islands', false, 'You over-count, not under-count.']] },
      { type: 'weapon', phase: 'weapon', q: 'Pick a weapon to "paint" a whole island. (More than one answer can be right!)',
        choices: [['ripple', true, 'BFS flood: spread layer by layer from the first cell.'], ['explorer', true, 'DFS flood works just as well — both are "flood fill".'], ['sniper', false, 'Nothing is sorted.'], ['pincer', false, 'No pairs to squeeze.']],
        insight: 'Signal → weapon: <b>grid + connected regions</b> → 🌊 Ripple or 🧭 Explorer flood fill.' },
      { type: 'order', phase: 'build', q: 'Build the plan.',
        items: ['count = 0', 'Scan every cell (r, c)', 'If it is unvisited land → count += 1', 'Flood from (r, c), marking all connected land visited', 'Return count'] },
      { type: 'viz', phase: 'watch', q: 'Watch the paint flood each island. Edit the grid to make your own map.', viz: 'grid', input: { grid: '11000\n11000\n00100\n00011' } },
      { type: 'code', phase: 'code', q: 'Plan → code (BFS flood).',
        code: {
          python: `from collections import deque

class Solution:
    def numIslands(self, grid):
        R, C = len(grid), len(grid[0])
        count = 0
        for r in range(R):
            for c in range(C):
                if grid[r][c] != '1':
                    continue
                count += 1
                grid[r][c] = '#'               # mark visited
                q = deque([(r, c)])
                while q:
                    i, j = q.popleft()
                    for x, y in ((i+1,j), (i-1,j), (i,j+1), (i,j-1)):
                        if 0 <= x < R and 0 <= y < C and grid[x][y] == '1':
                            grid[x][y] = '#'   # mark when pushing
                            q.append((x, y))
        return count`,
          javascript: `var numIslands = function (grid) {
  const R = grid.length, C = grid[0].length;
  let count = 0;
  for (let r = 0; r < R; r++)
    for (let c = 0; c < C; c++) {
      if (grid[r][c] !== '1') continue;
      count++;
      grid[r][c] = '#';                     // mark visited
      const q = [[r, c]];
      while (q.length) {
        const [i, j] = q.shift();
        for (const [x, y] of [[i+1,j],[i-1,j],[i,j+1],[i,j-1]])
          if (x >= 0 && x < R && y >= 0 && y < C && grid[x][y] === '1') {
            grid[x][y] = '#';               // mark when pushing
            q.push([x, y]);
          }
      }
    }
  return count;
};`,
        } },
      { type: 'mcq', phase: 'edge', q: 'Why mark a cell visited when PUSHING it, not when popping it?',
        choices: [['Otherwise the same cell can be pushed many times by different neighbors', true, 'Yes — that can blow up time and memory.'], ['It doesn\'t matter', false, 'It works, but can push duplicates — much slower on big grids.'], ['To count islands correctly', false, 'Counting is fine either way; it\'s about duplicates in the queue.']] },
    ],
    takeaway: '<b>Grid + regions / spreading</b> → flood fill with 🌊 Ripple (shortest steps) or 🧭 Explorer.',
    transfer: [['Max Area of Island', 695, 'max-area-of-island', 'explorer'], ['Rotting Oranges', 994, 'rotting-oranges', 'ripple'], ['Flood Fill', 733, 'flood-fill', 'ripple'], ['Surrounded Regions', 130, 'surrounded-regions', 'explorer']],
  },

  // ───────────────────────────── 10. Subsets
  {
    id: 'subsets', lc: 78, slug: 'subsets', title: 'Subsets', diff: 'Medium', w: 'explorer',
    story: 'Pizza time! For each topping you say YES or NO. List every possible pizza.',
    statement: 'Given an array of unique integers <code>nums</code>, return all possible subsets (the power set), in any order.',
    example: 'nums = [1, 2, 3]  →  [[], [1], [2], [1,2], [3], [1,3], [2,3], [1,2,3]]',
    steps: [
      { type: 'mcq', phase: 'understand', q: 'How many subsets does <code>[1, 2, 3]</code> have?',
        choices: [['8', true, 'Each element is in or out: 2 × 2 × 2 = 2³.'], ['6', false, 'Don\'t forget [] and [1,2,3].'], ['7', false, 'The empty set counts too.']],
        insight: 'The answer itself has 2ⁿ items — so O(2ⁿ) is unavoidable, and n will be small.' },
      { type: 'think', phase: 'hand', q: 'List them by making decisions one element at a time: 1? then 2? then 3?',
        a: 'Take 1 → take 2 → take 3: [1,2,3]; skip 3: [1,2]. Skip 2 → [1,3], [1]. Skip 1 → [2,3], [2], [3], []. That\'s a <b>decision tree</b>, and every leaf is a subset.' },
      { type: 'weapon', phase: 'weapon', q: 'Pick your weapon.',
        choices: [['explorer', true, 'Backtracking walks every path of the decision tree.'], ['savepoint', false, 'DP is for counting / best value. Here we must LIST every subset.'], ['radar', false, 'Nothing to look up.'], ['ripple', false, 'No shortest path here.']],
        insight: 'Signal → weapon: <b>"return ALL ..." + small n</b> → 🧭 Explorer.' },
      { type: 'think', phase: 'build', q: 'What "state" do you carry while walking the tree?',
        a: '<b>i</b> (which element we\'re deciding now) and <b>path</b> (choices so far). When i == n, path is one complete subset.' },
      { type: 'order', phase: 'build', q: 'Build the backtracking plan.',
        items: ['dfs(i): if i == n → save a COPY of path, return', 'Choose: path.append(nums[i])', 'Explore: dfs(i + 1)', 'Un-choose: path.pop()', 'Skip: dfs(i + 1)'],
        insight: 'The universal rhythm: <b>choose → explore → un-choose</b>.' },
      { type: 'viz', phase: 'watch', q: 'Watch the explorer walk the decision tree.', viz: 'subsets', input: { nums: '1,2,3' } },
      { type: 'code', phase: 'code', q: 'Plan → code.',
        code: {
          python: `class Solution:
    def subsets(self, nums):
        res, path = [], []
        def dfs(i):
            if i == len(nums):
                res.append(path[:])
                return
            path.append(nums[i])
            dfs(i + 1)
            path.pop()
            dfs(i + 1)
        dfs(0)
        return res`,
          javascript: `var subsets = function (nums) {
  const res = [], path = [];
  const dfs = (i) => {
    if (i === nums.length) { res.push([...path]); return; }
    path.push(nums[i]); dfs(i + 1);
    path.pop();         dfs(i + 1);
  };
  dfs(0);
  return res;
};`,
        } },
      { type: 'mcq', phase: 'edge', q: 'Why save a COPY of path (<code>path[:]</code>) instead of path itself?',
        choices: [['path keeps changing; saved references would all end up identical (empty)', true, 'Classic bug — every saved answer would be the same list.'], ['Copies are faster', false, 'They are slower, but needed.'], ['No reason', false, 'Try it without the copy and see.']] },
    ],
    takeaway: '<b>"All combinations / subsets / permutations"</b> → 🧭 Explorer: choose → explore → un-choose.',
    transfer: [['Permutations', 46, 'permutations', 'explorer'], ['Combination Sum', 39, 'combination-sum', 'explorer'], ['Subsets II', 90, 'subsets-ii', 'explorer'], ['Word Search', 79, 'word-search', 'explorer']],
  },

  // ───────────────────────────── 11. Linked List Cycle
  {
    id: 'cycle', lc: 141, slug: 'linked-list-cycle', title: 'Linked List Cycle', diff: 'Easy', w: 'tortoise',
    story: 'You follow arrows from node to node. Do you ever reach the end — or are you trapped running in circles forever?',
    statement: 'Given <code>head</code> of a linked list, return true if some node can be reached again by following <code>next</code> pointers. Follow-up: use O(1) memory.',
    example: '3 → 2 → 0 → −4 → (back to 2)  →  true',
    steps: [
      { type: 'mcq', phase: 'understand', q: 'What does a cycle look like?',
        choices: [['Some node\'s next points back to an earlier node', true, 'Then following next never reaches null.'], ['Two nodes have the same value', false, 'Values don\'t matter — pointers do.'], ['The list is very long', false, 'Long ≠ cyclic.']] },
      { type: 'mcq', phase: 'brute', q: 'Easy first idea: keep a radar of visited nodes; if you see one again → cycle. Memory cost?',
        choices: [['O(n)', true, 'Totally valid! But the follow-up asks for O(1).'], ['O(1)', false, 'You store every node.'], ['O(n²)', false, 'Just one entry per node.']],
        insight: 'A working answer with a constraint you can\'t meet is a hint: there must be a trick for O(1) memory.' },
      { type: 'think', phase: 'hand', q: 'Two runners on a circular track, one twice as fast. What happens? And on a straight track?',
        a: 'Circular: the fast one <b>laps and catches</b> the slow one. Straight: the fast one simply <b>reaches the end</b>. So "do they meet?" answers "is there a cycle?".' },
      { type: 'weapon', phase: 'weapon', q: 'Pick your weapon.',
        choices: [['tortoise', true, 'Fast & slow pointers — O(1) memory.'], ['radar', false, 'Works, but O(n) memory.'], ['pincer', false, 'Can\'t walk a singly linked list backward.'], ['ripple', false, 'No shortest path question here.']],
        insight: 'Signal → weapon: <b>linked list + cycle / middle + O(1) memory</b> → 🐇 Tortoise & Hare.' },
      { type: 'order', phase: 'build', q: 'Build the plan.',
        items: ['slow = head, fast = head', 'While fast and fast.next exist', 'slow = slow.next; fast = fast.next.next', 'If slow == fast → cycle!', 'Loop ended → fast hit the end → no cycle'] },
      { type: 'viz', phase: 'watch', q: 'Watch the race. <code>pos</code> = index the tail points back to (−1 = no cycle).', viz: 'cycle', input: { vals: '3,2,0,-4,5,7', pos: '1' } },
      { type: 'code', phase: 'code', q: 'Plan → code.',
        code: {
          python: `class Solution:
    def hasCycle(self, head):
        slow = fast = head
        while fast and fast.next:
            slow, fast = slow.next, fast.next.next
            if slow is fast:
                return True
        return False`,
          javascript: `var hasCycle = function (head) {
  let slow = head, fast = head;
  while (fast && fast.next) {
    slow = slow.next; fast = fast.next.next;
    if (slow === fast) return true;
  }
  return false;
};`,
        } },
      { type: 'mcq', phase: 'edge', q: 'Inside the cycle, why can\'t the hare "jump over" the tortoise forever?',
        choices: [['The gap between them shrinks by exactly 1 each step, so it must hit 0', true, 'Fast gains 1 node per step — it can\'t skip past.'], ['It can, sometimes', false, 'With speeds 1 and 2, never.'], ['Because the list is short', false, 'Length doesn\'t matter.']] },
    ],
    takeaway: '<b>Linked list + loop / middle + no extra memory</b> → 🐇 two speeds.',
    transfer: [['Middle of the Linked List', 876, 'middle-of-the-linked-list', 'tortoise'], ['Linked List Cycle II', 142, 'linked-list-cycle-ii', 'tortoise'], ['Find the Duplicate Number', 287, 'find-the-duplicate-number', 'tortoise'], ['Happy Number', 202, 'happy-number', 'tortoise']],
  },

  // ───────────────────────────── 12. Daily Temperatures
  {
    id: 'daily-temps', lc: 739, slug: 'daily-temperatures', title: 'Daily Temperatures', diff: 'Medium', w: 'bouncer',
    story: 'Each day writes in a diary: "how many days until it gets warmer than me?"',
    statement: 'Given <code>temperatures</code>, return <code>answer</code> where answer[i] is the number of days after day i until a warmer temperature (0 if never).',
    example: '[73, 74, 75, 71, 69, 72, 76, 73]  →  [1, 1, 4, 2, 1, 1, 0, 0]',
    steps: [
      { type: 'mcq', phase: 'understand', q: 'What is the answer for 71 (index 3)?',
        choices: [['2 — the next warmer is 72 at index 5', true, 'Yes: 69 is colder, 72 is warmer.'], ['1', false, 'Index 4 is 69, which is colder.'], ['3', false, '72 at index 5 already beats 71.']] },
      { type: 'mcq', phase: 'brute', q: 'Fists: for each day scan right until something warmer. Worst case?',
        choices: [['O(n²) — e.g. temperatures that keep falling', true, 'Each day scans almost to the end.'], ['O(n)', false, 'Only in friendly cases.'], ['O(n log n)', false, 'No sorting happening.']] },
      { type: 'think', phase: 'waste', q: 'Days 71 and 69 are both waiting for a warmer day. Then 72 arrives. Who gets answered?',
        a: '<b>Both at once!</b> One warm day answers ALL the colder days still waiting — starting from the most recent. Most recent first = a stack. And the waiting days are always in decreasing order — a <b>monotonic</b> stack.' },
      { type: 'weapon', phase: 'weapon', q: 'Pick your weapon.',
        choices: [['bouncer', true, 'Monotonic stack: warm day arrives → kick out & answer every colder waiter.'], ['stack', false, 'Close! It IS a stack — but one kept in sorted order. That special version is the Bouncer.'], ['leaderboard', false, 'A heap gives the min, not "next warmer to the right".'], ['scope', false, 'No window rule here.']],
        insight: 'Signal → weapon: <b>"next greater / warmer / smaller"</b> → 🚪 Bouncer.' },
      { type: 'order', phase: 'build', q: 'Build the plan.',
        items: ['ans = [0] * n, waiting = [] (indices)', 'For each day i', 'While waiting and temp[i] > temp[waiting top]', 'j = pop(); ans[j] = i − j', 'Push i — now it waits too'] },
      { type: 'viz', phase: 'watch', q: 'Watch the bouncer at work.', viz: 'mono', input: { temps: '73,74,75,71,69,72,76,73' } },
      { type: 'code', phase: 'code', q: 'Plan → code.',
        code: {
          python: `class Solution:
    def dailyTemperatures(self, temperatures):
        ans = [0] * len(temperatures)
        waiting = []
        for i, t in enumerate(temperatures):
            while waiting and t > temperatures[waiting[-1]]:
                j = waiting.pop()
                ans[j] = i - j
            waiting.append(i)
        return ans`,
          javascript: `var dailyTemperatures = function (temperatures) {
  const ans = new Array(temperatures.length).fill(0), waiting = [];
  temperatures.forEach((t, i) => {
    while (waiting.length && t > temperatures[waiting.at(-1)]) {
      const j = waiting.pop();
      ans[j] = i - j;
    }
    waiting.push(i);
  });
  return ans;
};`,
        } },
      { type: 'mcq', phase: 'edge', q: 'There\'s a while-loop inside a for-loop. What\'s the real total time?',
        choices: [['O(n) — each index is pushed once and popped at most once', true, 'Count the work per ITEM, not per loop. That is "amortized" thinking.'], ['O(n²)', false, 'Nested loops don\'t automatically mean n². Count pushes and pops.'], ['O(n log n)', false, 'No logs here.']] },
    ],
    takeaway: '<b>"Next greater / smaller"</b> → 🚪 Bouncer: the newcomer answers everyone weaker still waiting.',
    transfer: [['Next Greater Element I', 496, 'next-greater-element-i', 'bouncer'], ['Online Stock Span', 901, 'online-stock-span', 'bouncer'], ['Largest Rectangle in Histogram', 84, 'largest-rectangle-in-histogram', 'bouncer'], ['Trapping Rain Water', 42, 'trapping-rain-water', 'pincer']],
  },

  // ───────────────────────────── 13. Kth Largest
  {
    id: 'kth-largest', lc: 215, slug: 'kth-largest-element-in-an-array', title: 'Kth Largest Element in an Array', diff: 'Medium', w: 'leaderboard',
    story: 'A VIP club with only k seats. People arrive one by one. At the end, who is sitting by the door?',
    statement: 'Given <code>nums</code> and <code>k</code>, return the kth largest element (in sorted order, not the kth distinct).',
    example: 'nums = [3, 2, 1, 5, 6, 4], k = 2  →  5',
    steps: [
      { type: 'mcq', phase: 'understand', q: '<code>[3, 2, 1, 5, 6, 4]</code>, k = 2 → ?',
        choices: [['5', true, 'Largest is 6, second largest is 5.'], ['6', false, 'That\'s the 1st largest.'], ['2', false, 'That\'s the 2nd smallest.']] },
      { type: 'mcq', phase: 'brute', q: 'Fists: sort and pick. Cost?',
        choices: [['O(n log n)', true, 'A perfectly fine answer! But we sort ALL n numbers to learn about only k of them.'], ['O(n²)', false, 'Good sorts are n log n.'], ['O(k)', false, 'You must at least look at every number.']] },
      { type: 'think', phase: 'waste', q: 'To know the 2nd largest, do you need the exact order of the bottom four numbers?',
        a: 'No! Keep only the <b>top k</b> in a small club. The weakest club member sits at the door as gatekeeper: anyone stronger kicks them out; anyone weaker is turned away. At the end, the gatekeeper IS the kth largest.' },
      { type: 'weapon', phase: 'weapon', q: 'Which weapon always knows the weakest member instantly, even as members change?',
        choices: [['leaderboard', true, 'A min-heap of size k: top = weakest = gatekeeper.'], ['radar', false, 'Hash maps have no order.'], ['sniper', false, 'Array isn\'t sorted.'], ['stack', false, 'A stack gives the most recent, not the weakest.']],
        insight: 'Signal → weapon: <b>"k largest / kth largest / top k"</b> → 🏆 Leaderboard.' },
      { type: 'mcq', phase: 'build', q: 'We want the k LARGEST. Why a MIN-heap and not a max-heap?',
        choices: [['Its top is the weakest of the top-k: exactly who to kick out, and at the end, the answer', true, 'That\'s the trick that confuses everyone at first.'], ['Min-heaps are faster', false, 'Same speed.'], ['It doesn\'t matter', false, 'With a max-heap of size k you\'d keep the k smallest.']] },
      { type: 'order', phase: 'build', q: 'Build the plan.',
        items: ['club = empty min-heap', 'For each x in nums: push x', 'If club has more than k members → pop the top (weakest)', 'After the loop, the top of club is the answer'] },
      { type: 'viz', phase: 'watch', q: 'Watch the gatekeeper.', viz: 'heap', input: { nums: '3,2,1,5,6,4', k: '2' } },
      { type: 'code', phase: 'code', q: 'Plan → code.',
        code: {
          python: `import heapq

class Solution:
    def findKthLargest(self, nums, k):
        club = []
        for x in nums:
            heapq.heappush(club, x)
            if len(club) > k:
                heapq.heappop(club)
        return club[0]`,
          javascript: `// LeetCode provides MinPriorityQueue for JavaScript.
var findKthLargest = function (nums, k) {
  const club = new MinPriorityQueue();
  for (const x of nums) {
    club.enqueue(x);
    if (club.size() > k) club.dequeue();
  }
  return club.front();
};`,
        } },
      { type: 'mcq', phase: 'edge', q: 'What\'s the time complexity of the heap approach?',
        choices: [['O(n log k)', true, 'n pushes, each costs log of the club size (k).'], ['O(n log n)', false, 'The heap never grows beyond k + 1.'], ['O(nk)', false, 'Heaps are logarithmic, not linear.']] },
    ],
    takeaway: '<b>Top k / kth / repeatedly the min or max</b> → 🏆 Leaderboard (min-heap of size k for "largest").',
    transfer: [['Top K Frequent Elements', 347, 'top-k-frequent-elements', 'leaderboard'], ['K Closest Points to Origin', 973, 'k-closest-points-to-origin', 'leaderboard'], ['Merge k Sorted Lists', 23, 'merge-k-sorted-lists', 'leaderboard'], ['Find Median from Data Stream', 295, 'find-median-from-data-stream', 'leaderboard']],
  },

  // ───────────────────────────── 14. Subarray Sum Equals K
  {
    id: 'subarray-sum-k', lc: 560, slug: 'subarray-sum-equals-k', title: 'Subarray Sum Equals K', diff: 'Medium', w: 'ammo',
    story: 'You walk along a road with mile markers. How many stretches of road are exactly k miles long — when some stretches go "backwards" (negative)?',
    statement: 'Given <code>nums</code> and <code>k</code>, return the number of contiguous subarrays whose sum equals k. Numbers may be negative.',
    example: 'nums = [1, 2, 3], k = 3  →  2   ([1,2] and [3])',
    steps: [
      { type: 'mcq', phase: 'understand', q: '<code>[1, 2, 3]</code>, k = 3. How many subarrays?',
        choices: [['2: [1,2] and [3]', true, 'Contiguous stretches only.'], ['1', false, 'Both [1,2] and [3] sum to 3.'], ['3', false, '[1,3] isn\'t contiguous.']] },
      { type: 'mcq', phase: 'weapon', q: '"Contiguous subarray" smells like a sliding window. Why does Scope FAIL here?',
        choices: [['Negatives: growing the window can make the sum SMALLER, so you never know whether to shrink', true, 'The window\'s "rule" needs: bigger window ⇒ bigger sum. Negatives break it.'], ['Windows can\'t count', false, 'They can — that\'s not the issue.'], ['It doesn\'t fail', false, 'Try [1, −1, 1] with k = 1.']],
        insight: 'A signal can lie! Always check the weapon\'s <b>requirements</b> (Scope needs a monotonic rule).' },
      { type: 'think', phase: 'hand', q: 'Prefix sums: <code>P[0] = 0</code>, <code>P[i+1] = P[i] + nums[i]</code>. Then sum(i..j) = P[j+1] − P[i]. If that must equal k, what do we need at each step?',
        a: 'P[j+1] − P[i] = k  →  <b>P[i] = P[j+1] − k</b>. At each position ask: <i>"How many earlier prefix sums equal current − k?"</i> Each one is a stretch ending here that sums to k.' },
      { type: 'weapon', phase: 'weapon', q: '"How many earlier prefix sums equal X?" — which weapon pairs with the Mile Markers to answer that in O(1)?',
        choices: [['radar', true, 'A hash map: prefix sum → how many times seen.'], ['leaderboard', false, 'We need exact matches, not min/max.'], ['sniper', false, 'Prefix sums aren\'t sorted (negatives!).'], ['stack', false, 'Order of recency doesn\'t matter here.']],
        insight: 'Signal → weapon: <b>subarray sum = k (with negatives)</b> → 📏 Mile Markers + 📡 Radar.' },
      { type: 'order', phase: 'build', q: 'Build the plan.',
        items: ['count = 0, running = 0, seen = {0: 1}', 'For each x: running += x', 'count += seen[running − k] (0 if missing)', 'seen[running] += 1', 'Return count'] },
      { type: 'mcq', phase: 'edge', q: 'Why does seen start as <code>{0: 1}</code>?',
        choices: [['So stretches that start at index 0 get counted (the empty prefix P[0] = 0)', true, 'Without it, [1,2] in the example would be missed.'], ['Hash maps can\'t be empty', false, 'They can.'], ['It\'s optional', false, 'Remove it and the answer for [1,2,3], k=3 becomes 1.']] },
      { type: 'viz', phase: 'watch', q: 'Watch the running total and the radar of prefix sums.', viz: 'prefix', input: { nums: '1,2,1,-1,2,3', k: '3' } },
      { type: 'code', phase: 'code', q: 'Plan → code.',
        code: {
          python: `from collections import defaultdict

class Solution:
    def subarraySum(self, nums, k):
        seen = defaultdict(int)
        seen[0] = 1
        running = count = 0
        for x in nums:
            running += x
            count += seen[running - k]
            seen[running] += 1
        return count`,
          javascript: `var subarraySum = function (nums, k) {
  const seen = new Map([[0, 1]]);
  let running = 0, count = 0;
  for (const x of nums) {
    running += x;
    count += seen.get(running - k) || 0;
    seen.set(running, (seen.get(running) || 0) + 1);
  }
  return count;
};`,
        } },
    ],
    takeaway: '<b>Range sums</b> → 📏 Mile Markers. <b>Count stretches hitting a target</b> → add the 📡 Radar.',
    transfer: [['Range Sum Query - Immutable', 303, 'range-sum-query-immutable', 'ammo'], ['Contiguous Array', 525, 'contiguous-array', 'ammo'], ['Continuous Subarray Sum', 523, 'continuous-subarray-sum', 'ammo'], ['Path Sum III', 437, 'path-sum-iii', 'ammo']],
  },
];
DQ.M = Object.fromEntries(DQ.MISSIONS.map((m) => [m.id, m]));
