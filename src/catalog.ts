import * as sort from './algorithms/sorting'
import * as search from './algorithms/search'
import * as structures from './algorithms/structures'
import * as graphs from './algorithms/graphs'
import * as advanced from './algorithms/advanced'
import * as boards from './algorithms/boards'
import advancedText from './algorithms/advanced.ts?raw'
import boardsText from './algorithms/boards.ts?raw'
import * as extras from './algorithms/extras'
import sortingText from './algorithms/sorting.ts?raw'
import searchText from './algorithms/search.ts?raw'
import structureText from './algorithms/structures.ts?raw'
import graphText from './algorithms/graphs.ts?raw'
import extraText from './algorithms/extras.ts?raw'
import type { Context } from './engine'
import sortingJS from './algorithms/sorting.ts?source-js'
import searchJS from './algorithms/search.ts?source-js'
import structuresJS from './algorithms/structures.ts?source-js'
import graphsJS from './algorithms/graphs.ts?source-js'
import extrasJS from './algorithms/extras.ts?source-js'
import advancedJS from './algorithms/advanced.ts?source-js'
import boardsJS from './algorithms/boards.ts?source-js'
const jsSources = new Map([
  [sortingText, sortingJS],
  [searchText, searchJS],
  [structureText, structuresJS],
  [graphText, graphsJS],
  [extraText, extrasJS],
  [advancedText, advancedJS],
  [boardsText, boardsJS],
])
export type Run = (a: number[], t: Context, target: number) => number | void
export type Algo = {
  name: string
  group: string
  layout: string
  run: Run
  javascript: string
  code: string
  description: string
  best: string
  time: string
  space: string
}
export const catalog: Algo[] = []
function group(
  group: string,
  layout: string,
  text: string,
  rows: [string, Run, string, string, string, string][],
) {
  for (const [name, run, description, best, time, space] of rows) {
    const key = Object.entries({
      ...sort,
      ...search,
      ...structures,
      ...graphs,
      ...extras,
      ...advanced,
      ...boards,
    }).find(([, fn]) => fn === run)![0]
    const code = text
      .split('export function ' + key + '(')[1]
      .split('\nexport function ')[0]
    const js = jsSources
      .get(text)!
      .split('export function ' + key + '(')[1]
      .split('\nexport function ')[0]
    catalog.push({
      javascript: ('function ' + key + '(' + js).trim(),
      name,
      group,
      layout,
      run,
      description,
      best,
      time,
      space,
      code: ('function ' + key + '(' + code).trim(),
    })
  }
}
group('Sorting', 'bars', sortingText, [
  [
    'Bubble sort',
    sort.bubbleSort,
    'Compare adjacent elements and swap them when they are out of order.',
    'O(n)',
    'O(n²)',
    'O(1)',
  ],
  [
    'Selection sort',
    sort.selectionSort,
    'Select the smallest remaining element and move it into position.',
    'O(n²)',
    'O(n²)',
    'O(1)',
  ],
  [
    'Insertion sort',
    sort.insertionSort,
    'Grow a sorted prefix by moving each new value left into position.',
    'O(n)',
    'O(n²)',
    'O(1)',
  ],
  [
    'Merge sort',
    sort.mergeSort,
    'Split the array in half and merge the sorted halves.',
    'O(n log n)',
    'O(n log n)',
    'O(n)',
  ],
  [
    'Quick sort',
    sort.quickSort,
    'Partition around the last value, then sort each side recursively.',
    'O(n log n)',
    'O(n²)',
    'O(n)',
  ],
  [
    'Heap sort',
    sort.heapSort,
    'Build a max heap and move its largest element to the end.',
    'O(n)',
    'O(n log n)',
    'O(1)',
  ],
  [
    'Counting sort',
    sort.countingSort,
    'Count each integer, then write the values in ascending order.',
    'O(n + k)',
    'O(n + k)',
    'O(k)',
  ],
  [
    'Radix sort',
    sort.radixSort,
    'Group integers by successive digits, preserving order within buckets.',
    'O(n)',
    'O(d(n + 10))',
    'O(n + 10)',
  ],
])
group('Searching', 'bars', searchText, [
  [
    'Linear search',
    search.linearSearch,
    'Check each element in sequence until the target is found.',
    'O(1)',
    'O(n)',
    'O(1)',
  ],
  [
    'Binary search',
    search.binarySearch,
    'Halve the sorted search interval after each comparison.',
    'O(1)',
    'O(log n)',
    'O(1)',
  ],
  [
    'Jump search',
    search.jumpSearch,
    'Skip sorted blocks, then scan the block containing the target.',
    'O(1)',
    'O(√n)',
    'O(1)',
  ],
  [
    'Interpolation search',
    search.interpolationSearch,
    'Estimate a target position from the values at the interval boundaries.',
    'O(1)',
    'O(n)',
    'O(1)',
  ],
])
for (const name of [
  'Array',
  'Stack',
  'Queue',
  'Deque',
  'Singly linked list',
  'Doubly linked list',
  'Circular linked list',
])
  group(
    'Linear structures',
    name.includes('list') ? 'list' : 'cells',
    structureText,
    [
      [
        name,
        name.includes('list')
          ? structures.linkedList
          : structures.linearStructure,
        'Inspect each operation and follow the order of the stored values.',
        'O(1)',
        'O(n)',
        'O(n)',
      ],
    ],
  )
for (const name of [
  'Min heap',
  'Max heap',
  'Inorder traversal',
  'Preorder traversal',
  'Postorder traversal',
  'Level order traversal',
])
  group('Trees and heaps', 'tree', structureText, [
    [
      name,
      name.includes('heap') ? structures.heapBuild : structures.treeTraversal,
      name.includes('heap')
        ? 'Insert values one by one and restore the heap property after each insertion.'
        : 'Visit a complete binary tree in ' +
          name.split(' ')[0].toLowerCase() +
          ' order.',
      'O(n)',
      name.includes('heap') ? 'O(n log n)' : 'O(n)',
      'O(n)',
    ],
  ])
for (const [name, fn, time, desc] of [
  [
    'Breadth-first search',
    graphs.graphWalk,
    'O(VE + V)',
    'Explore outgoing edges one level at a time using a queue.',
  ],
  [
    'Depth-first search',
    graphs.graphWalk,
    'O(VE + V)',
    'Follow outgoing edges using a stack before exploring siblings.',
  ],
  [
    'Dijkstra',
    graphs.shortestPath,
    'O(V² + VE)',
    'Settle the closest vertex and relax its outgoing edges.',
  ],
  [
    'Bellman–Ford',
    graphs.shortestPath,
    'O(VE)',
    'Relax edges repeatedly and detect reachable negative cycles.',
  ],
  [
    'Topological sort',
    graphs.topological,
    'O(VE + V)',
    'Remove vertices without prerequisites to order a directed acyclic graph.',
  ],
] as [string, Run, string, string][])
  group('Graphs', 'graph', graphText, [[name, fn, desc, '—', time, 'O(V + E)']])
for (const name of ['Linear probing', 'Quadratic probing', 'Double hashing'])
  group('Hashing', 'cells', structureText, [
    [
      name,
      structures.hashTable,
      'Resolve collisions by probing a table with 17 slots.',
      'O(n)',
      'O(nm)',
      'O(m)',
    ],
  ])
for (const name of ['Factorial', 'Fibonacci'])
  group('Recursion', 'cells', extraText, [
    [
      name,
      extras.recursion,
      'Follow the active call stack as each recursive call returns a value.',
      'O(1)',
      name === 'Factorial' ? 'O(n)' : 'O(φⁿ)',
      'O(n)',
    ],
  ])
group('Dynamic programming', 'cells', extraText, [
  [
    'Coin change',
    extras.coinChange,
    'Find the fewest coins that add up to the target amount.',
    'O(nA)',
    'O(nA)',
    'O(A)',
  ],
  [
    'Longest increasing subsequence',
    extras.increasing,
    'Extend earlier increasing subsequences and reconstruct a longest one.',
    'O(n²)',
    'O(n²)',
    'O(n)',
  ],
])
group(
  'Trees and heaps',
  'bst',
  advancedText,
  (['Binary search tree', 'AVL tree'] as const).map((n) => [
    n,
    advanced.searchTree,
    'Build a search tree, then insert, delete, or look up a key.',
    'O(n)',
    n === 'AVL tree' ? 'O(n log n)' : 'O(n²)',
    'O(n)',
  ]),
)
group('Trees and heaps', 'tree', structureText, [
  [
    'Binary tree',
    structures.treeTraversal,
    'Inspect the binary tree in level order.',
    'O(n)',
    'O(n)',
    'O(n)',
  ],
])
group('Linear structures', 'cells', boardsText, [
  [
    'Circular queue',
    boards.circularQueue,
    'Trace the front and tail of an eight-slot circular buffer.',
    'O(1)',
    'O(n)',
    'O(1)',
  ],
])
group('Hashing', 'cells', advancedText, [
  [
    'Separate chaining',
    advanced.chaining,
    'Inspect bucket lengths and follow keys in each chain.',
    'O(n)',
    'O(n²)',
    'O(n)',
  ],
])
group('Graphs', 'graph', advancedText, [
  [
    'Floyd–Warshall',
    advanced.allPairs,
    'Improve all-pairs distances by considering each intermediate vertex.',
    'O(V³)',
    'O(V³)',
    'O(V²)',
  ],
  [
    'Prim',
    advanced.spanning,
    'Grow a minimum spanning forest by choosing the cheapest crossing edge.',
    'O(E log E)',
    'O(VE + E log E)',
    'O(V + E)',
  ],
  [
    'Kruskal',
    advanced.spanning,
    'Join distinct components in increasing edge-weight order.',
    'O(E log E)',
    'O(EV)',
    'O(V + E)',
  ],
])
group('Graphs', 'board', boardsText, [
  [
    'A* pathfinding',
    boards.gridSearch,
    'Find a shortest four-directional grid path with Manhattan distance.',
    'O(1)',
    'O(V² log V)',
    'O(V)',
  ],
])
group('Recursion', 'cells', advancedText, [
  [
    'Tower of Hanoi',
    advanced.hanoi,
    'Read each disk’s peg by index, from the smallest disk to the largest.',
    'O(2ⁿ)',
    'O(2ⁿ)',
    'O(n)',
  ],
  [
    'N-Queens',
    advanced.queens,
    'Place one queen per row. Each value records its column.',
    'O(1)',
    'O(n² · n!)',
    'O(n)',
  ],
])
group('Recursion', 'board', boardsText, [
  [
    'Sudoku solver',
    boards.sudoku,
    'Fill the most constrained empty cell, backtracking on a conflict.',
    'O(1)',
    'O(9ᵉ)',
    'O(e)',
  ],
  [
    'Maze solver',
    boards.gridSearch,
    'Explore open grid cells with a stack and reconstruct a route to the exit.',
    'O(1)',
    'O(V + E)',
    'O(V)',
  ],
])
group('Dynamic programming', 'cells', advancedText, [
  [
    '0/1 knapsack',
    advanced.knapsack,
    'Choose each item at most once to maximize value within capacity.',
    'O(nC)',
    'O(nC)',
    'O(nC)',
  ],
  [
    'Longest common subsequence',
    advanced.stringDP,
    'Compare two strings one prefix at a time and reconstruct their shared subsequence.',
    'O(mn)',
    'O(mn)',
    'O(mn)',
  ],
  [
    'Edit distance',
    advanced.stringDP,
    'Find a minimum sequence of inserts, deletes and substitutions.',
    'O(mn)',
    'O(mn)',
    'O(mn)',
  ],
])
group('Hashing', 'cells', structureText, [
  [
    'Hash table',
    structures.tableOperations,
    'Insert, delete and look up numeric keys in a map.',
    'O(n)',
    'Implementation dependent',
    'O(n)',
  ],
])
export const groups = [...new Set(catalog.map((a) => a.group))]
export function operations(name: string) {
  if (name === 'Circular queue') return ['Enqueue', 'Dequeue']
  if (name === 'Binary search tree' || name === 'AVL tree')
    return ['Build', 'Insert', 'Delete', 'Search']
  if (name === 'Hash table') return ['Insert', 'Delete', 'Search']
  if (name === 'Stack') return ['Push', 'Pop', 'Traverse', 'Search']
  if (name === 'Queue') return ['Enqueue', 'Dequeue', 'Traverse', 'Search']
  return [
    'Traverse',
    'Search',
    'Append',
    'Prepend',
    'Remove front',
    'Remove back',
  ]
}
