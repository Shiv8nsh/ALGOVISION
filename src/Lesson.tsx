import type { Algo } from './catalog'
const lessons: Record<string, [string, string, string]> = {
  'Bubble sort': [
    'A swap must happen only when the left value is strictly larger, so equal values keep their order.',
    'Use the early-exit flag to detect an already sorted array.',
    'On [2, 1, 3], which value is guaranteed to be settled after one pass?',
  ],
  'Selection sort': [
    'The min index must restart at the current boundary on each pass.',
    'Selection sort uses at most n − 1 swaps.',
    'Can a single long-distance swap reverse equal elements?',
  ],
  'Insertion sort': [
    'The prefix before the current element is already sorted.',
    'Short or nearly sorted runs need few moves.',
    'How many swaps does an already sorted input need?',
  ],
  'Merge sort': [
    'Read from both sorted halves before writing their merged output.',
    'Stable merging works well for combining sorted records.',
    'Why choose the left value when the keys are equal?',
  ],
  'Quick sort': [
    'After partitioning, the pivot is in its final position.',
    'Partitioning is also useful in selection algorithms.',
    'Which input makes a last-element pivot repeatedly produce an empty partition?',
  ],
  'Heap sort': [
    'Shrink the heap boundary after each extraction.',
    'A heap supports repeated extraction of extreme values.',
    'Why should the sorted suffix be excluded from heapification?',
  ],
  'Binary search': [
    'The input must already be sorted.',
    'Look up a value in a sorted index.',
    'Why does each iteration discard at least half of the interval?',
  ],
  Dijkstra: [
    'A settled distance is final only when edge weights are nonnegative.',
    'Find cheapest routes when travel costs are nonnegative.',
    'When can a cheaper indirect route replace a direct edge?',
  ],
  'Bellman–Ford': [
    'Only negative cycles reachable from the source affect this run.',
    'Model routes with credits as negative weights.',
    'Why can one more relaxation after V − 1 passes signal a cycle?',
  ],
  'AVL tree': [
    'Update subtree heights after each rotation.',
    'Balanced search trees keep lookups logarithmic.',
    'Which rotation restores balance after inserting 30, 20, 10?',
  ],
  'Circular queue': [
    'Distinguish a full buffer from an empty one by tracking size.',
    'Fixed-size queues support bounded buffering.',
    'What happens to the next insertion index after slot 7?',
  ],
}
const general: Record<string, [string, string, string]> = {
  Sorting: [
    'Compare keys consistently when duplicates are present.',
    'Use a sorted array to support ordered scans and binary search.',
    'Try sorted, reverse-sorted, and duplicate-heavy inputs. Which counters change?',
  ],
  Searching: [
    'Check both the empty input and an absent target.',
    'Use a search to locate a matching record.',
    'What condition proves the target is absent?',
  ],
  'Linear structures': [
    'Check the empty structure before removing a value.',
    'Stacks represent nested calls. Queues preserve arrival order.',
    'How does removing from the front change the remaining order?',
  ],
  'Trees and heaps': [
    'A tree stored in level order has children at indices 2i + 1 and 2i + 2.',
    'A hierarchy makes parent-child relationships explicit.',
    'How does the tree change when you add one more value?',
  ],
  Graphs: [
    'A vertex can be unreachable even when other vertices have outgoing edges.',
    'Graph models describe routes, dependencies and networks.',
    'What happens if you disconnect the destination?',
  ],
  Hashing: [
    'Use a normalized remainder when a key can be negative.',
    'Hash tables support lookup by key.',
    'Choose keys that collide. How does their insertion order affect the result?',
  ],
  Recursion: [
    'Identify the stopping condition before following a recursive call.',
    'Recursive search explores a smaller subproblem or a partial assignment.',
    'Which state causes the algorithm to return immediately?',
  ],
  'Dynamic programming': [
    'Set base cases before reading earlier table entries.',
    'Reuse overlapping subproblems to avoid repeated work.',
    'Which earlier states are needed to compute the current one?',
  ],
}
export function Lesson({ alg }: { alg: Algo }) {
  const [mistake, application, prompt] = lessons[alg.name] || general[alg.group]
  return (
    <details className="growth">
      <summary>Study notes</summary>
      <h3>Common mistake</h3>
      <p>{mistake}</p>
      <h3>Application</h3>
      <p>{application}</p>
      <h3>Try it</h3>
      <p>{prompt}</p>
    </details>
  )
}
