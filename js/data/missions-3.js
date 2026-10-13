// Missions, part 3: Trees and Heaps.
DQ.MISSIONS.push(
  // ───────────────────────────── Trees 1. Maximum Depth
  {
    id: 'max-depth', lc: 104, slug: 'maximum-depth-of-binary-tree', title: 'Maximum Depth of Binary Tree', diff: 'Easy', w: 'commander',
    story: 'A general wants to know how many ranks deep his army goes. He doesn\'t count everyone himself: he asks his two captains.',
    statement: 'Given the <code>root</code> of a binary tree, return its maximum depth: the number of nodes along the longest path from the root down to the farthest leaf.',
    example: 'root = [3,9,20,null,null,15,7]  →  3',
    steps: [
      { type: 'mcq', phase: 'understand', q: 'What is the depth of a tree with a single node?',
        choices: [
          ['1', true, 'Here depth counts NODES on the path, so the root alone = 1. (An empty tree = 0.)'],
          ['0', false, 'In this problem depth counts nodes, not edges. A lone root has depth 1.'],
          ['It\'s undefined', false, 'It\'s well defined: 1.'],
        ],
        insight: 'Always pin down whether "depth" or "height" counts <b>nodes</b> or <b>edges</b>. Off-by-one bugs live here.' },
      { type: 'think', phase: 'hand', q: 'Tree <code>[3,9,20,null,null,15,7]</code>. Suppose someone TELLS you the left subtree (9) has depth 1 and the right subtree (20) has depth 2. What\'s the depth of the whole tree?',
        a: '1 + max(1, 2) = <b>3</b>. You never looked below 20 yourself: you trusted the answer that came up from below. That\'s the whole trick: <b>a node\'s answer = combine its children\'s answers</b>.' },
      { type: 'mcq', phase: 'brute', q: 'Fists: list every root-to-leaf path and take the longest. What\'s wasteful about that?',
        choices: [
          ['Paths share their upper parts, so you re-walk the top of the tree for every path', true, 'The recursive version visits each node exactly once.'],
          ['It gives the wrong answer', false, 'It\'s correct, just wasteful.'],
          ['Nothing, it\'s O(1)', false, 'You must at least visit every node.'],
        ] },
      { type: 'weapon', phase: 'weapon', q: 'Pick your weapon. (More than one is right!)',
        choices: [
          ['commander', true, 'Ask each child for its depth, then combine: 1 + max(left, right).'],
          ['ripple', true, 'BFS works too: count how many levels the queue goes through. Both are O(n).'],
          ['sniper', false, 'A plain binary tree isn\'t sorted, so there\'s nothing to binary-search.'],
          ['savepoint', false, 'Each subtree is solved exactly once already; there\'s nothing repeated to save.'],
        ],
        insight: 'Signal → weapon: <b>a tree answer built from the subtrees\' answers</b> → 🎖️ Chain of Command.' },
      { type: 'order', phase: 'build', q: 'Build the recursion.',
        items: ['If node is empty → return 0 (base case)', 'Ask the left child: L = depth(node.left)', 'Ask the right child: R = depth(node.right)', 'Combine and report up: return 1 + max(L, R)'],
        insight: 'The universal tree recipe: <b>base case → ask children → combine</b>. Trust the recursive call; don\'t trace the whole tree in your head.' },
      { type: 'viz', phase: 'watch', q: 'Watch the reports bubble up. Badges show what each node reported.', viz: 'treedepth', input: { tree: '3,9,20,null,null,15,7' } },
      { type: 'code', phase: 'code', q: 'Plan → code.',
        code: {
          python: `class Solution:
    def maxDepth(self, root):
        if root is None:
            return 0
        return 1 + max(self.maxDepth(root.left), self.maxDepth(root.right))`,
          javascript: `var maxDepth = function (root) {
  if (!root) return 0;
  return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
};`,
        } },
      { type: 'mcq', phase: 'edge', q: 'A completely skewed tree: a straight line of 10,000 nodes. What could go wrong in Python?',
        choices: [
          ['Python\'s recursion limit (~1000) is hit; use BFS or an explicit stack', true, 'Recursion depth = tree height. Skewed trees are the edge case for every recursive tree solution.'],
          ['A wrong answer', false, 'The logic is right; the call stack is the issue.'],
          ['Nothing', false, 'Python\'s default recursion limit is about 1,000.'],
        ] },
    ],
    takeaway: '<b>Tree answer = combine the children\'s answers</b> → 🎖️ Chain of Command: base case, ask children, combine.',
    transfer: [['Minimum Depth of Binary Tree', 111, 'minimum-depth-of-binary-tree', 'ripple'], ['Balanced Binary Tree', 110, 'balanced-binary-tree', 'commander'], ['Same Tree', 100, 'same-tree', 'commander'], ['Path Sum', 112, 'path-sum', 'commander']],
  },

  // ───────────────────────────── Trees 2. Invert Binary Tree
  {
    id: 'invert-tree', lc: 226, slug: 'invert-binary-tree', title: 'Invert Binary Tree', diff: 'Easy', w: 'commander',
    story: 'Hold the family tree up to a mirror: every left becomes a right, all the way down.',
    statement: 'Given the <code>root</code> of a binary tree, invert it (mirror it left ↔ right) and return its root.',
    example: '[4,2,7,1,3,6,9]  →  [4,7,2,9,6,3,1]',
    steps: [
      { type: 'mcq', phase: 'understand', q: 'Is swapping just the root\'s two children enough?',
        choices: [
          ['No: every node\'s children must be swapped, all the way down', true, 'A mirror flips every level, not just the top one.'],
          ['Yes', false, 'Then the grandchildren stay in the old order: under 2 you\'d still have 1, 3 instead of 3, 1.'],
          ['Only the leaves need swapping', false, 'Leaves have no children to swap.'],
        ] },
      { type: 'think', phase: 'hand', q: 'Mirror <code>[4,2,7,1,3,6,9]</code> on paper. Describe the work you do at ONE node.',
        a: 'At each node: <b>swap its left and right child</b>. Then make sure each child\'s subtree gets mirrored too. The same tiny job repeats at every node, which is a perfect fit for recursion.' },
      { type: 'weapon', phase: 'weapon', q: 'Pick your weapon. (More than one is right!)',
        choices: [
          ['commander', true, 'Each node: swap my two children, then tell each child to do the same.'],
          ['ripple', true, 'BFS works too: pop a node, swap its children, push them.'],
          ['pincer', false, 'Pincer works on arrays from both ends. Trees don\'t have "ends".'],
          ['leaderboard', false, 'Nothing needs ordering by size.'],
        ],
        insight: 'Signal → weapon: <b>the same small job at every node</b> → 🎖️ let recursion carry it down the tree.' },
      { type: 'order', phase: 'build', q: 'Build the recursion.',
        items: ['If node is empty → return None', 'Swap: node.left, node.right = node.right, node.left', 'Invert the left subtree', 'Invert the right subtree', 'Return node'],
        insight: 'Swap before or after recursing? Either works, because each node\'s swap is independent of the others.' },
      { type: 'viz', phase: 'watch', q: 'Watch every node swap its children. Try your own tree too.', viz: 'treeinvert', input: { tree: '4,2,7,1,3,6,9' } },
      { type: 'code', phase: 'code', q: 'Plan → code.',
        code: {
          python: `class Solution:
    def invertTree(self, root):
        if root is None:
            return None
        root.left, root.right = root.right, root.left
        self.invertTree(root.left)
        self.invertTree(root.right)
        return root`,
          javascript: `var invertTree = function (root) {
  if (!root) return null;
  [root.left, root.right] = [root.right, root.left];
  invertTree(root.left);
  invertTree(root.right);
  return root;
};`,
        } },
      { type: 'mcq', phase: 'edge', q: 'Time and space?',
        choices: [
          ['O(n) time, O(h) space for the call stack (h = height)', true, 'Each node is visited once, and the stack is as deep as the tree.'],
          ['O(n²) time', false, 'No node is visited twice.'],
          ['O(log n) time', false, 'You must touch every node to swap it.'],
        ] },
    ],
    takeaway: '<b>The same small job at every node</b> → 🎖️ Chain of Command carries it down the tree.',
    transfer: [['Symmetric Tree', 101, 'symmetric-tree', 'commander'], ['Same Tree', 100, 'same-tree', 'commander'], ['Subtree of Another Tree', 572, 'subtree-of-another-tree', 'commander'], ['Merge Two Binary Trees', 617, 'merge-two-binary-trees', 'commander']],
  },

  // ───────────────────────────── Trees 3. Level Order
  {
    id: 'level-order', lc: 102, slug: 'binary-tree-level-order-traversal', title: 'Binary Tree Level Order Traversal', diff: 'Medium', w: 'ripple',
    story: 'Take a family photo one generation per row: grandparents, then parents, then the kids.',
    statement: 'Given the <code>root</code> of a binary tree, return the level order traversal of its values: left to right, level by level.',
    example: '[3,9,20,null,null,15,7]  →  [[3],[9,20],[15,7]]',
    steps: [
      { type: 'mcq', phase: 'understand', q: 'What shape is the output?',
        choices: [
          ['A list of lists, one inner list per level', true, 'So we must know exactly where each level ends.'],
          ['One flat list of values', false, 'We need the rows kept separate.'],
          ['Just the number of levels', false, 'We need the values too.'],
        ] },
      { type: 'think', phase: 'hand', q: 'Read <code>[3,9,20,null,null,15,7]</code> row by row. When you finish row 2 (9, 20), where does row 3 come from?',
        a: 'Row 3 = the <b>children of row 2</b>, in order. Each row is produced by the row before it, so nodes are processed <b>first in, first out</b>: a queue.' },
      { type: 'mcq', phase: 'waste', q: 'Why not use DFS (Explorer) here?',
        choices: [
          ['DFS dives deep first (3, 9, then 20, 15…), mixing rows unless you also carry the depth', true, 'DFS can work if you pass the depth along, but BFS matches "level by level" naturally.'],
          ['DFS can\'t reach every node', false, 'It can.'],
          ['DFS is slower', false, 'Both are O(n).'],
        ] },
      { type: 'weapon', phase: 'weapon', q: 'Pick your weapon.',
        choices: [
          ['ripple', true, 'BFS: the queue holds exactly one level at a time.'],
          ['commander', false, 'Combining children\'s answers isn\'t the goal here; the goal is ORDER by level.'],
          ['stack', false, 'A stack is last-in-first-out, so it would scramble the order.'],
          ['leaderboard', false, 'Nothing is ordered by size.'],
        ],
        insight: 'Signal → weapon: <b>level by level / row by row</b> → 🌊 Ripple.' },
      { type: 'order', phase: 'build', q: 'Build the plan.',
        items: ['If root is empty → return []', 'queue = [root]', 'While the queue isn\'t empty: size = len(queue)', 'Pop exactly size nodes, record their values, push their children', 'Append this level\'s values to the answer'],
        insight: 'The key trick: snapshot <b>len(queue)</b> before the inner loop. Those nodes are exactly one level.' },
      { type: 'viz', phase: 'watch', q: 'Watch the queue process one level at a time.', viz: 'treelevels', input: { tree: '3,9,20,null,null,15,7' } },
      { type: 'code', phase: 'code', q: 'Plan → code.',
        code: {
          python: `from collections import deque

class Solution:
    def levelOrder(self, root):
        if not root:
            return []
        out, q = [], deque([root])
        while q:
            level = []
            for _ in range(len(q)):          # exactly one level
                node = q.popleft()
                level.append(node.val)
                if node.left:
                    q.append(node.left)
                if node.right:
                    q.append(node.right)
            out.append(level)
        return out`,
          javascript: `var levelOrder = function (root) {
  if (!root) return [];
  const out = [];
  let q = [root];
  while (q.length) {
    out.push(q.map((n) => n.val));          // this whole queue is one level
    const next = [];
    for (const n of q) {
      if (n.left) next.push(n.left);
      if (n.right) next.push(n.right);
    }
    q = next;
  }
  return out;
};`,
        } },
      { type: 'mcq', phase: 'edge', q: 'How would you return the levels bottom-up (LeetCode 107)?',
        choices: [
          ['Same BFS, then reverse the list of levels', true, 'Small twist, same weapon.'],
          ['Use a stack instead of a queue', false, 'That scrambles the order within each level.'],
          ['You need DP', false, 'No overlapping sub-problems here.'],
        ] },
    ],
    takeaway: '<b>Level by level</b> → 🌊 Ripple: snapshot the queue size for each level.',
    transfer: [['Binary Tree Right Side View', 199, 'binary-tree-right-side-view', 'ripple'], ['Average of Levels in Binary Tree', 637, 'average-of-levels-in-binary-tree', 'ripple'], ['Binary Tree Zigzag Level Order Traversal', 103, 'binary-tree-zigzag-level-order-traversal', 'ripple'], ['Minimum Depth of Binary Tree', 111, 'minimum-depth-of-binary-tree', 'ripple']],
  },

  // ───────────────────────────── Trees 4. Validate BST
  {
    id: 'validate-bst', lc: 98, slug: 'validate-binary-search-tree', title: 'Validate Binary Search Tree', diff: 'Medium', w: 'commander',
    story: 'A library shelved as a tree: every book to the LEFT of a book must come before it, and every book to the RIGHT after it. Not just the neighbors, the whole side.',
    statement: 'Given the <code>root</code> of a binary tree, decide if it is a valid binary search tree: every value in a node\'s left subtree is smaller than the node, every value in its right subtree is larger, and both subtrees are BSTs too.',
    example: '[2,1,3]  →  true\n[5,1,4,null,null,3,6]  →  false',
    steps: [
      { type: 'mcq', phase: 'understand', q: 'Tree <code>[5,4,6,null,null,3,7]</code>. Every node is bigger than its left child and smaller than its right child. Is it a valid BST?',
        choices: [
          ['No: 3 sits in 5\'s RIGHT subtree, but 3 < 5', true, 'The rule is about the WHOLE subtree, not just direct children. This is the classic trap.'],
          ['Yes', false, 'Look at 3: it\'s fine compared with its parent 6, but it\'s also in 5\'s right subtree, so it must be > 5.'],
          ['Only if it\'s balanced', false, 'Balance has nothing to do with the BST rule.'],
        ],
        insight: 'Checking only parent-child pairs is the #1 wrong answer to this problem.' },
      { type: 'think', phase: 'hand', q: 'As you walk DOWN from the root, what do you learn about the values allowed below you?',
        a: 'Going LEFT of 5 means "everything here must be < 5" (a new upper bound). Going RIGHT of 5 means "> 5" (a new lower bound). Each node inherits a <b>range (low, high)</b> from its ancestors, and the range only ever gets tighter.' },
      { type: 'mcq', phase: 'brute', q: 'Fists: for each node, scan its whole subtree to check every value against it. Cost?',
        choices: [
          ['O(n²) on a skewed tree', true, 'Every node re-scans everything below it.'],
          ['O(n)', false, 'Each node scans its subtree, which can be large.'],
          ['O(log n)', false, 'You can\'t even look at every node in log time.'],
        ] },
      { type: 'weapon', phase: 'weapon', q: 'Pick your weapon.',
        choices: [
          ['commander', true, 'Pass the allowed range DOWN to each child, and get valid / invalid back UP.'],
          ['knife', false, 'Checking only each parent-child pair is exactly the trap from step 1.'],
          ['sniper', false, 'BSTs are related to binary search, but here you must check every single node.'],
          ['radar', false, 'Nothing to look up.'],
        ],
        insight: 'Trees pass information in two directions: <b>down</b> (constraints from ancestors) and <b>up</b> (answers from children).' },
      { type: 'order', phase: 'build', q: 'Build the recursion.',
        items: ['valid(node, low, high): an empty node → True', 'If node.val is not strictly between low and high → False', 'The left child must fit in (low, node.val)', 'The right child must fit in (node.val, high)', 'Start with valid(root, −∞, +∞)'] },
      { type: 'viz', phase: 'watch', q: 'Watch the ranges flow down. One node looks fine next to its parent but breaks an ancestor\'s rule.', viz: 'treebst', input: { tree: '8,4,12,2,6,10,14,null,null,5,9' } },
      { type: 'code', phase: 'code', q: 'Plan → code.',
        code: {
          python: `class Solution:
    def isValidBST(self, root):
        def valid(node, low, high):
            if node is None:
                return True
            if not (low < node.val < high):
                return False
            return (valid(node.left, low, node.val) and
                    valid(node.right, node.val, high))
        return valid(root, float('-inf'), float('inf'))`,
          javascript: `var isValidBST = function (root) {
  const valid = (node, low, high) => {
    if (!node) return true;
    if (!(low < node.val && node.val < high)) return false;
    return valid(node.left, low, node.val) && valid(node.right, node.val, high);
  };
  return valid(root, -Infinity, Infinity);
};`,
        } },
      { type: 'mcq', phase: 'edge', q: 'A neat second solution: an in-order traversal of a valid BST produces…',
        choices: [
          ['A strictly increasing sequence', true, 'So you can also check that each in-order value beats the previous one.'],
          ['A decreasing sequence', false, 'In-order is left, node, right, so values come out smallest first.'],
          ['A random order', false, 'For a BST it\'s always sorted.'],
        ] },
    ],
    takeaway: '<b>Pass constraints down, answers up</b> → 🎖️ Chain of Command carrying a (low, high) range.',
    transfer: [['Kth Smallest Element in a BST', 230, 'kth-smallest-element-in-a-bst', 'commander'], ['Lowest Common Ancestor of a BST', 235, 'lowest-common-ancestor-of-a-binary-search-tree', 'sniper'], ['Search in a Binary Search Tree', 700, 'search-in-a-binary-search-tree', 'sniper'], ['Convert Sorted Array to BST', 108, 'convert-sorted-array-to-binary-search-tree', 'commander']],
  },

  // ───────────────────────────── Trees 5. Diameter
  {
    id: 'tree-diameter', lc: 543, slug: 'diameter-of-binary-tree', title: 'Diameter of Binary Tree', diff: 'Easy', w: 'commander',
    story: 'Find the longest walk between ANY two people in the family tree. It might never pass through the oldest ancestor.',
    statement: 'Given the <code>root</code> of a binary tree, return the length of its diameter: the number of EDGES on the longest path between any two nodes. The path may or may not pass through the root.',
    example: '[1,2,3,4,5]  →  3   (4 → 2 → 1 → 3)',
    steps: [
      { type: 'mcq', phase: 'understand', q: 'Does the longest path have to go through the root?',
        choices: [
          ['No: it can bend at any node', true, 'Picture a huge left subtree and nothing on the root\'s right side.'],
          ['Yes, always', false, 'Only sometimes. That\'s what makes this problem interesting.'],
          ['Only in a BST', false, 'Order doesn\'t matter here.'],
        ] },
      { type: 'think', phase: 'hand', q: 'Suppose the longest path BENDS at node X. In terms of X\'s two subtrees, how long is it?',
        a: '<b>height(X.left) + height(X.right)</b> (counting edges down each side). So at every node, the best path bending there = left height + right height. The diameter is the max of that over ALL nodes.' },
      { type: 'mcq', phase: 'brute', q: 'Fists: for every node, compute both subtree heights from scratch. Cost?',
        choices: [
          ['O(n²): each height computation re-walks its whole subtree', true, 'Heights get recomputed over and over.'],
          ['O(n)', false, 'Only if each height is computed once.'],
          ['O(2ⁿ)', false, 'Not that bad.'],
        ] },
      { type: 'think', phase: 'waste', q: 'Heights get recomputed again and again. When does a node ALREADY know its children\'s heights for free?',
        a: 'During the same bottom-up (post-order) recursion that computes heights! Each call returns its height UP to its parent, and on the way it updates a shared <code>best = max(best, left + right)</code>. One pass, O(n). <b>Return one thing, record another.</b>' },
      { type: 'weapon', phase: 'weapon', q: 'Pick your weapon.',
        choices: [
          ['commander', true, 'Children report heights; each node combines them and updates the global best.'],
          ['ripple', false, 'BFS gives levels, not "the longest bend through each node".'],
          ['savepoint', false, 'You could cache heights, but a single post-order pass already computes each one once.'],
          ['explorer', false, 'Listing every path is exponential.'],
        ],
        insight: 'Signal → weapon: <b>"longest / max path anywhere in a tree"</b> → 🎖️ post-order with a global best.' },
      { type: 'order', phase: 'build', q: 'Build the recursion.',
        items: ['best = 0', 'height(node): an empty node → 0', 'L = height(node.left), R = height(node.right)', 'best = max(best, L + R)   ← the path bending here', 'return 1 + max(L, R)   ← the height reported upward'],
        insight: 'The pattern to remember: <b>what you RETURN (height) is not what you\'re ASKED (diameter)</b>. Track the real answer on the side.' },
      { type: 'viz', phase: 'watch', q: 'Watch the heights come up. The winning path doesn\'t pass through the root here!', viz: 'treediam', input: { tree: '1,2,null,3,4,5,null,null,6' } },
      { type: 'code', phase: 'code', q: 'Plan → code.',
        code: {
          python: `class Solution:
    def diameterOfBinaryTree(self, root):
        best = 0
        def height(node):
            nonlocal best
            if node is None:
                return 0
            L, R = height(node.left), height(node.right)
            best = max(best, L + R)       # path bending here
            return 1 + max(L, R)          # height reported up
        height(root)
        return best`,
          javascript: `var diameterOfBinaryTree = function (root) {
  let best = 0;
  const height = (node) => {
    if (!node) return 0;
    const L = height(node.left), R = height(node.right);
    best = Math.max(best, L + R);        // path bending here
    return 1 + Math.max(L, R);           // height reported up
  };
  height(root);
  return best;
};`,
        } },
      { type: 'mcq', phase: 'edge', q: 'This diameter counts EDGES. If a problem counted NODES on the path instead, what changes?',
        choices: [
          ['Add 1: nodes = edges + 1', true, 'Always re-read whether a path length counts nodes or edges.'],
          ['Nothing', false, 'A path of 3 edges has 4 nodes.'],
          ['Multiply by 2', false, 'No.'],
        ] },
    ],
    takeaway: '<b>Return one thing, track another</b> → 🎖️ the post-order "global best" trick.',
    transfer: [['Binary Tree Maximum Path Sum', 124, 'binary-tree-maximum-path-sum', 'commander'], ['Balanced Binary Tree', 110, 'balanced-binary-tree', 'commander'], ['Longest Univalue Path', 687, 'longest-univalue-path', 'commander'], ['Count Good Nodes in Binary Tree', 1448, 'count-good-nodes-in-binary-tree', 'commander']],
  },

  // ───────────────────────────── Heaps 1. Last Stone Weight
  {
    id: 'last-stone', lc: 1046, slug: 'last-stone-weight', title: 'Last Stone Weight', diff: 'Easy', w: 'leaderboard',
    story: 'A rock-smashing game: always smash the two HEAVIEST rocks together. Equal rocks both shatter; otherwise the difference survives.',
    statement: 'Given <code>stones</code>, repeatedly smash the two heaviest. If they weigh x ≤ y: when x == y both are destroyed, otherwise a stone of weight y − x remains. Return the weight of the last stone, or 0 if none is left.',
    example: '[2,7,4,1,8,1]  →  1',
    steps: [
      { type: 'mcq', phase: 'understand', q: 'You smash 8 and 7. What goes back into the pile?',
        choices: [
          ['A stone of weight 1', true, '8 − 7 = 1 survives.'],
          ['Nothing', false, 'Only EQUAL stones both vanish.'],
          ['A stone of weight 15', false, 'Smashing subtracts, it doesn\'t add.'],
        ] },
      { type: 'mcq', phase: 'brute', q: 'Fists: sort the pile, smash the top two, put the leftover back and re-sort. Cost?',
        choices: [
          ['O(n² log n): a full sort after every smash', true, 'Up to n smashes, each followed by an n log n sort.'],
          ['O(n)', false, 'Sorting alone is n log n.'],
          ['O(log n)', false, 'No.'],
        ],
        insight: 'The waste: re-sorting EVERYTHING just to find the top two again.' },
      { type: 'weapon', phase: 'weapon', q: 'Pick your weapon.',
        choices: [
          ['leaderboard', true, 'A max-heap hands you the heaviest stone instantly and accepts the leftover in O(log n).'],
          ['knife', false, 'Smashing the heaviest IS the greedy rule, but you still need a structure that keeps finding the heaviest.'],
          ['stack', false, 'A stack gives you the most RECENT stone, not the heaviest.'],
          ['sniper', false, 'Nothing stays sorted for binary search as stones change.'],
        ],
        insight: 'Signal → weapon: <b>repeatedly take the biggest (or smallest) while things keep changing</b> → 🏆 Leaderboard.' },
      { type: 'mcq', phase: 'build', q: 'Python\'s <code>heapq</code> is a MIN-heap. How do you get a max-heap?',
        choices: [
          ['Store negated weights: −8 becomes the "smallest"', true, 'The classic Python trick. Negate on the way in and on the way out.'],
          ['Sort the list in descending order first', false, 'heapq ignores how the list was sorted; it still pops the minimum.'],
          ['It\'s impossible', false, 'Negation makes it easy.'],
        ] },
      { type: 'order', phase: 'build', q: 'Build the plan.',
        items: ['Push every stone (negated) into a heap', 'While 2 or more stones remain: pop the heaviest y, then the next heaviest x', 'If y > x → push y − x back', 'Return the remaining stone, or 0'] },
      { type: 'viz', phase: 'watch', q: 'Watch the max-heap feed the smasher.', viz: 'stones', input: { stones: '2,7,4,1,8,1' } },
      { type: 'code', phase: 'code', q: 'Plan → code.',
        code: {
          python: `import heapq

class Solution:
    def lastStoneWeight(self, stones):
        heap = [-s for s in stones]      # negate → max-heap
        heapq.heapify(heap)
        while len(heap) > 1:
            y = -heapq.heappop(heap)     # heaviest
            x = -heapq.heappop(heap)     # second heaviest
            if y > x:
                heapq.heappush(heap, -(y - x))
        return -heap[0] if heap else 0`,
          javascript: `// LeetCode provides MaxPriorityQueue for JavaScript.
var lastStoneWeight = function (stones) {
  const heap = new MaxPriorityQueue();
  for (const s of stones) heap.enqueue(s);
  while (heap.size() > 1) {
    const y = heap.dequeue(), x = heap.dequeue();   // two heaviest
    if (y > x) heap.enqueue(y - x);
  }
  return heap.size() ? heap.front() : 0;
};`,
        } },
      { type: 'mcq', phase: 'edge', q: 'What\'s the overall time complexity with a heap?',
        choices: [
          ['O(n log n)', true, 'At most n smashes, each costing O(log n).'],
          ['O(n²)', false, 'Heap operations are logarithmic.'],
          ['O(n)', false, 'Each smash still costs log n.'],
        ] },
    ],
    takeaway: '<b>Keep grabbing the biggest while the pile changes</b> → 🏆 a max-heap.',
    transfer: [['Kth Largest Element in a Stream', 703, 'kth-largest-element-in-a-stream', 'leaderboard'], ['Task Scheduler', 621, 'task-scheduler', 'leaderboard'], ['Reorganize String', 767, 'reorganize-string', 'leaderboard'], ['Single-Threaded CPU', 1834, 'single-threaded-cpu', 'leaderboard']],
  },

  // ───────────────────────────── Heaps 2. Top K Frequent
  {
    id: 'top-k-frequent', lc: 347, slug: 'top-k-frequent-elements', title: 'Top K Frequent Elements', diff: 'Medium', w: 'leaderboard',
    story: 'A music app wants the k most-played songs from a giant listening log.',
    statement: 'Given an integer array <code>nums</code> and an integer <code>k</code>, return the k most frequent elements, in any order.',
    example: 'nums = [1,1,1,2,2,3], k = 2  →  [1,2]',
    steps: [
      { type: 'mcq', phase: 'understand', q: 'Which two jobs are hiding inside this problem?',
        choices: [
          ['Count how often each number appears, then pick the k biggest counts', true, 'Two jobs usually means two weapons, one after the other.'],
          ['Sort the numbers', false, 'Sorting the values doesn\'t tell you which are most frequent.'],
          ['Find duplicates', false, 'That\'s only part of counting.'],
        ] },
      { type: 'weapon', phase: 'weapon', q: 'Job 1, counting: which weapon?',
        choices: [
          ['radar', true, 'A hash map: value → count, built in one pass.'],
          ['leaderboard', false, 'A heap can\'t count; it orders things you already counted.'],
          ['scope', false, 'The occurrences aren\'t contiguous.'],
          ['stack', false, 'No nesting.'],
        ] },
      { type: 'mcq', phase: 'brute', q: 'Job 2, fists: sort all (value, count) pairs by count and take the first k. Cost?',
        choices: [
          ['O(m log m) for m distinct values', true, 'Totally fine! But you sort everyone just to keep k of them.'],
          ['O(n²)', false, 'Good sorts are m log m.'],
          ['O(k)', false, 'You must look at every distinct value at least once.'],
        ] },
      { type: 'weapon', phase: 'weapon', q: 'Job 2: keep only the top k by count. Which weapon?',
        choices: [
          ['leaderboard', true, 'A min-heap of size k ordered by count: its top is the least frequent of the club, the one to kick out.'],
          ['sniper', false, 'Counts aren\'t sorted.'],
          ['pincer', false, 'Nothing to squeeze.'],
          ['knife', false, 'There\'s no single "best move"; you need to keep a ranked club.'],
        ],
        insight: 'Weapons combine: <b>📡 count first, then 🏆 keep the top k</b>.' },
      { type: 'order', phase: 'build', q: 'Build the plan.',
        items: ['count = a frequency map of nums', 'For each (value, freq): push (freq, value) into a min-heap', 'If the heap holds more than k items → pop (drops the least frequent)', 'Return the values left in the heap'] },
      { type: 'viz', phase: 'watch', q: 'Watch the radar count, then the heap keep the top k.', viz: 'topk', input: { nums: '1,1,1,2,2,3,4,4,4,4,5', k: '2' } },
      { type: 'code', phase: 'code', q: 'Plan → code.',
        code: {
          python: `import heapq
from collections import Counter

class Solution:
    def topKFrequent(self, nums, k):
        count = Counter(nums)                 # 📡 radar
        heap = []
        for value, freq in count.items():     # 🏆 club of size k
            heapq.heappush(heap, (freq, value))
            if len(heap) > k:
                heapq.heappop(heap)           # drop the least frequent
        return [value for freq, value in heap]`,
          javascript: `var topKFrequent = function (nums, k) {
  const count = new Map();                          // 📡 radar
  for (const x of nums) count.set(x, (count.get(x) || 0) + 1);
  // Bucket sort: bucket[f] = values seen exactly f times (O(n), no heap needed).
  const bucket = Array.from({ length: nums.length + 1 }, () => []);
  for (const [v, f] of count) bucket[f].push(v);
  const out = [];
  for (let f = bucket.length - 1; f > 0 && out.length < k; f--) out.push(...bucket[f]);
  return out.slice(0, k);
};`,
        } },
      { type: 'mcq', phase: 'edge', q: 'Bonus: counts are never bigger than n. Can you skip the heap entirely?',
        choices: [
          ['Yes: bucket sort. bucket[f] = values seen f times, read from high f to low, O(n)', true, 'The JavaScript version above does exactly that. Knowing the value range unlocks counting tricks.'],
          ['No, a heap is required', false, 'Bounded counts allow buckets.'],
          ['Only with binary search', false, 'No binary search needed.'],
        ] },
    ],
    takeaway: '<b>Top k of something you must count first</b> → 📡 Radar, then 🏆 Leaderboard (or buckets).',
    transfer: [['Top K Frequent Words', 692, 'top-k-frequent-words', 'leaderboard'], ['Sort Characters By Frequency', 451, 'sort-characters-by-frequency', 'radar'], ['K Closest Points to Origin', 973, 'k-closest-points-to-origin', 'leaderboard'], ['Kth Largest Element in an Array', 215, 'kth-largest-element-in-an-array', 'leaderboard']],
  },

  // ───────────────────────────── Heaps 3. K Closest Points
  {
    id: 'k-closest', lc: 973, slug: 'k-closest-points-to-origin', title: 'K Closest Points to Origin', diff: 'Medium', w: 'leaderboard',
    story: 'A delivery drone parked at (0, 0) can only visit k customers today. Pick the k closest.',
    statement: 'Given an array of <code>points</code> [x, y] and an integer <code>k</code>, return the k points closest to the origin (Euclidean distance), in any order.',
    example: 'points = [[1,3],[-2,2]], k = 1  →  [[-2,2]]',
    steps: [
      { type: 'mcq', phase: 'understand', q: 'Do you need the square root to compare distances?',
        choices: [
          ['No: compare x² + y² directly, the order stays the same', true, 'Skipping the square root avoids floating-point fuss and is faster.'],
          ['Yes, always', false, 'If a² < b² then a < b for non-negative numbers, so the root changes nothing.'],
          ['Use |x| + |y| instead', false, 'That\'s Manhattan distance, a different measure.'],
        ] },
      { type: 'think', phase: 'hand', q: 'This is "top k", but for the SMALLEST distances. In Kth Largest we kept a MIN-heap of size k. What should we keep here?',
        a: 'The mirror image: a <b>MAX-heap of size k</b>. Its top is the FARTHEST of our k closest: the gatekeeper. Any new point closer than the gatekeeper kicks it out.' },
      { type: 'weapon', phase: 'weapon', q: 'Pick your weapon.',
        choices: [
          ['leaderboard', true, 'A max-heap of size k keeps the k closest so far.'],
          ['sniper', false, 'Points aren\'t sorted by distance. (Quickselect also works, but that\'s a different tool.)'],
          ['scope', false, 'There\'s no contiguous window.'],
          ['savepoint', false, 'No overlapping sub-problems.'],
        ],
        insight: 'Signal → weapon: <b>"k closest / k smallest"</b> → 🏆 a MAX-heap of size k.' },
      { type: 'mcq', phase: 'build', q: 'In Python (min-heap only), how do you build the max-heap by distance?',
        choices: [
          ['Push (−distance, point)', true, 'The farthest point now has the smallest key, so it sits on top, ready to be kicked out.'],
          ['Push (distance, point)', false, 'That\'s a min-heap: its top would be the CLOSEST point, the one you want to keep.'],
          ['Sort the points first', false, 'Then you don\'t need a heap at all, but it costs n log n.'],
        ] },
      { type: 'order', phase: 'build', q: 'Build the plan.',
        items: ['For each point: d = x² + y²', 'Push (−d, point) onto the heap', 'If the heap holds more than k → pop (removes the farthest)', 'Return the points left in the heap'] },
      { type: 'viz', phase: 'watch', q: 'Watch the farthest point get kicked out each time.', viz: 'kclosest', input: { points: '1,3; -2,2; 5,-1; 0,2; 3,3', k: '2' } },
      { type: 'code', phase: 'code', q: 'Plan → code.',
        code: {
          python: `import heapq

class Solution:
    def kClosest(self, points, k):
        heap = []
        for x, y in points:
            heapq.heappush(heap, (-(x*x + y*y), x, y))   # max-heap by distance
            if len(heap) > k:
                heapq.heappop(heap)                       # kick out the farthest
        return [[x, y] for _, x, y in heap]`,
          javascript: `// Sorting is simple and fast enough here (n ≤ 10⁴): O(n log n).
// The heap version is O(n log k) — same idea as the Python code.
var kClosest = function (points, k) {
  const d = ([x, y]) => x * x + y * y;
  return points.sort((a, b) => d(a) - d(b)).slice(0, k);
};`,
        } },
      { type: 'mcq', phase: 'edge', q: 'With a heap of size k, what\'s the time complexity?',
        choices: [
          ['O(n log k)', true, 'Every point does at most one push and one pop on a heap of size ≤ k + 1.'],
          ['O(n log n)', false, 'The heap never grows past k + 1.'],
          ['O(nk)', false, 'Heap operations are logarithmic.'],
        ] },
    ],
    takeaway: '<b>k smallest → max-heap of size k; k largest → min-heap of size k.</b> The top is always the one to kick out.',
    transfer: [['Kth Largest Element in an Array', 215, 'kth-largest-element-in-an-array', 'leaderboard'], ['Kth Smallest Element in a Sorted Matrix', 378, 'kth-smallest-element-in-a-sorted-matrix', 'leaderboard'], ['Find K Closest Elements', 658, 'find-k-closest-elements', 'pincer'], ['Top K Frequent Elements', 347, 'top-k-frequent-elements', 'leaderboard']],
  },

  // ───────────────────────────── Heaps 4. Median from Data Stream
  {
    id: 'median-stream', lc: 295, slug: 'find-median-from-data-stream', title: 'Find Median from Data Stream', diff: 'Hard', w: 'leaderboard',
    story: 'A live scoreboard must show the MEDIAN score after every new score arrives, thousands of times a second.',
    statement: 'Design <code>MedianFinder</code> with <code>addNum(num)</code> and <code>findMedian()</code>, which returns the median of all numbers added so far (the average of the two middle values when the count is even).',
    example: 'addNum(1), addNum(2), findMedian() → 1.5\naddNum(3), findMedian() → 2',
    steps: [
      { type: 'mcq', phase: 'understand', q: 'What\'s the median of <code>[5, 1, 3, 2]</code>?',
        choices: [
          ['2.5: sorted it\'s [1, 2, 3, 5], the average of 2 and 3', true, 'Even count → average the two middle values.'],
          ['3', false, 'Sort first, then with an even count average the two middles.'],
          ['2.75', false, 'That\'s the mean (average of everything), not the median.'],
        ] },
      { type: 'mcq', phase: 'brute', q: 'Fists: keep a list and sort it on every findMedian call. Cost per call?',
        choices: [
          ['O(n log n): far too slow when calls arrive constantly', true, 'Thousands of calls × a full sort each.'],
          ['O(1)', false, 'Sorting isn\'t free.'],
          ['O(log n)', false, 'A full sort is n log n.'],
        ] },
      { type: 'think', phase: 'waste', q: 'To know the median, do you need the WHOLE sorted order, or just the middle?',
        a: 'Only the middle! Split the numbers into a <b>low half</b> and a <b>high half</b>. The median lives at the border: the BIGGEST of the low half and the SMALLEST of the high half. Keep those two values instantly reachable and you\'re done.' },
      { type: 'weapon', phase: 'weapon', q: 'Which weapon gives "biggest of the low half" and "smallest of the high half" instantly, even as numbers keep arriving?',
        choices: [
          ['leaderboard', true, 'Two heaps facing each other: a max-heap for the low half and a min-heap for the high half.'],
          ['sniper', false, 'Binary search finds the insert spot in a sorted list in O(log n), but inserting still shifts O(n) items.'],
          ['pincer', false, 'Nothing to squeeze from both ends.'],
          ['radar', false, 'Hash maps have no order.'],
        ],
        insight: 'Signal → weapon: <b>the median (or any middle) of a changing set</b> → 🏆🏆 two heaps.' },
      { type: 'order', phase: 'build', q: 'Build addNum and findMedian.',
        items: ['Push the new number into low (a max-heap)', 'Move low\'s top into high, so every low ≤ every high', 'If high now has more items than low → move high\'s top back to low', 'findMedian: low\'s top if the sizes differ, else the average of both tops'],
        insight: 'Two invariants: <b>everything in low ≤ everything in high</b>, and <b>low has the same size as high or one more</b>.' },
      { type: 'viz', phase: 'watch', q: 'Watch both heaps stay balanced around the middle.', viz: 'median', input: { nums: '5,15,1,3,8,7' } },
      { type: 'code', phase: 'code', q: 'Plan → code.',
        code: {
          python: `import heapq

class MedianFinder:
    def __init__(self):
        self.low = []      # max-heap (store negatives): the smaller half
        self.high = []     # min-heap: the bigger half

    def addNum(self, num):
        heapq.heappush(self.low, -num)
        heapq.heappush(self.high, -heapq.heappop(self.low))
        if len(self.high) > len(self.low):
            heapq.heappush(self.low, -heapq.heappop(self.high))

    def findMedian(self):
        if len(self.low) > len(self.high):
            return -self.low[0]
        return (-self.low[0] + self.high[0]) / 2`,
          javascript: `// LeetCode provides MaxPriorityQueue / MinPriorityQueue for JavaScript.
class MedianFinder {
  constructor() {
    this.low = new MaxPriorityQueue();    // the smaller half
    this.high = new MinPriorityQueue();   // the bigger half
  }
  addNum(num) {
    this.low.enqueue(num);
    this.high.enqueue(this.low.dequeue());
    if (this.high.size() > this.low.size()) this.low.enqueue(this.high.dequeue());
  }
  findMedian() {
    if (this.low.size() > this.high.size()) return this.low.front();
    return (this.low.front() + this.high.front()) / 2;
  }
}`,
        } },
      { type: 'mcq', phase: 'edge', q: 'What do addNum and findMedian cost?',
        choices: [
          ['addNum O(log n), findMedian O(1)', true, 'A few heap pushes/pops per add; the median is just one or two tops.'],
          ['Both O(n)', false, 'No scanning happens.'],
          ['Both O(1)', false, 'Heap pushes cost log n.'],
        ] },
    ],
    takeaway: '<b>Median / middle of a changing set</b> → two 🏆 heaps balanced around the middle.',
    transfer: [['Sliding Window Median', 480, 'sliding-window-median', 'leaderboard'], ['IPO', 502, 'ipo', 'leaderboard'], ['Kth Largest Element in a Stream', 703, 'kth-largest-element-in-a-stream', 'leaderboard'], ['Merge k Sorted Lists', 23, 'merge-k-sorted-lists', 'leaderboard']],
  },
);
DQ.M = Object.fromEntries(DQ.MISSIONS.map((m) => [m.id, m]));
