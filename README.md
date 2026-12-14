# AlgoVision

*Don't just learn algorithms. See them think.*

AlgoVision is a browser-based data structures and algorithms workspace. Inspect an input, step through an operation, and follow the corresponding line of source. Each run records snapshots, so moving the timeline backward also restores the diagram and counters.

![Desktop sorting workspace](docs/workspace.png)

## Run locally

Use Node.js 24 or later with npm.

```sh
npm install
npm run dev
```

```sh
npm test
npm run build
npm run preview
```

For Vercel, import the repository, select Vite, use `npm run build` and publish `dist`. The app runs entirely in the browser. No environment variables or accounts are required.

## Using the workspace

Search the sidebar or expand a category. **Edit input** accepts an array, a structure operation, a graph edge list, a puzzle, or problem parameters depending on the algorithm. The first bubble-sort comparison is selected when the workspace opens. **Reset** returns to the initial input.

- **Playback** supports pause, forward and backward stepping, speed selection, a seekable timeline and focus mode. Use Space and the arrow keys when focus is on the workspace. Press / to search.
- **Inspector** shows the reference implementation, active line, complexity, study notes and a theoretical growth explorer. Drag its left edge or focus the separator and use the arrow keys to resize it. On a phone, open **Code & analysis**.
- **Arena** runs two sorting algorithms on identical input. Counts come from the execution trace. Timing is a mean over 256 local runs, excluding snapshots, animation, input copying and DOM rendering. Small differences are sensitive to timer resolution, JIT warmup and the browser. Compare counts before interpreting microseconds.
- **Practice** provides six worked questions across three difficulty levels, optional hints and immediate feedback. Accuracy uses submitted answers.
- **Playground** supports custom structures and operations. Carry a linear structure's current state into the next experiment. Export the experiment as JSON or import/export an integer array in the workspace input editor.
- **Progress** stores explored algorithms, completed traces, bookmarks and answer counts in local storage. Browser profiles maintain separate records.

## Implementation checklist

- [x] Sorting — bubble, selection, insertion, merge, quick, heap, counting and radix.
- [x] Searching — linear, binary, jump and interpolation.
- [x] Linear structures — array, stack, queue, circular queue, deque, singly linked, doubly linked and circular linked lists.
- [x] Trees and heaps — binary tree, binary search tree, AVL tree, min heap, max heap and four tree traversals.
- [x] Graphs — BFS, DFS, Dijkstra, Bellman–Ford, Floyd–Warshall, Prim, Kruskal, topological sort and grid A*.
- [x] Hashing — map operations, linear and quadratic probing, double hashing and separate chaining.
- [x] Recursion and backtracking — factorial, Fibonacci, Tower of Hanoi, N-Queens, Sudoku and a maze solver.
- [x] Dynamic programming — 0/1 knapsack, LCS, LIS, coin change and edit distance.

## Reading the diagrams

- Array bars share a numeric axis. Negative values extend below zero. Indices appear beneath the baseline.
- Trees built from level-order input use array child indices. Search trees record actual links after insertion, deletion and balancing. Duplicate BST keys occupy one node.
- Graph edges are directed, except in the minimum-spanning-forest lessons. Vertices are numbered from zero. Edit triples of source, destination and weight, then drag nodes to arrange the view. A* uses a four-directional unit-cost grid with a Manhattan heuristic.
- Separate chaining shows each bucket's length, with its current sequence in the step explanation. Tower of Hanoi shows the peg assigned to each disk. N-Queens shows the selected column for each row.
- The string and knapsack lessons show the current DP row. Their final steps reconstruct a solution. For coin change, infinity means an unreachable amount.
- A fixed upper bound on input size keeps traces responsive. Sudoku stops after 4,000 recursive attempts and reports when the trace limit is reached.

## Architecture

React, TypeScript and Vite power the client. SVG renders the diagrams, Lucide supplies controls, and Tailwind utilities and CSS define the layout. Fonts are bundled. CSS transitions respect reduced motion.

| Source | Responsibility |
| --- | --- |
| `src/algorithms/` | Sorting, searching, structures, graphs, recursion and DP |
| `src/engine.ts` | Trace instrumentation, frame snapshots, counters and array validation |
| `src/catalog.ts` | Algorithm names, educational metadata, source text and renderer selection |
| `vite.config.ts` | Source-line instrumentation and readable JavaScript source generation |
| `src/Diagram.tsx` | SVG bars, trees, graph interaction, grids and indexed cells |
| `src/Inspector.tsx` | Source synchronization, export and analysis |
| `src/Activities.tsx`, `src/Playground.tsx` | Arena, practice, progress and structure experiments |
| `src/tests/` | Trace regression and boundary-case tests |

Complexity refers to the algorithm implementation, excluding the storage needed to retain visualization history. Graph scans follow the supplied edge lists. Comparisons in Arena count explicit key comparisons. Array writes count instrumented output writes.

All algorithms provide TypeScript and/or JavaScript source. Bubble sort also provides Python, Java, C++ and pseudocode views. Instrumented functions accept a trace context, defined in the engine. The inspector displays reference code.

## Screenshots

[Desktop workspace](docs/workspace.png) · [Mobile workspace in light mode](docs/mobile.png)

## Planned

Additional translated code listings across the full catalog, a larger question bank, full-table DP inspection and intermediate AVL rotation diagrams. The current AVL display records rotation events and shows the resulting tree after each operation.

## Contributing

Add an algorithm in its category module, register its metadata, and supply a focused test for the expected result and one boundary case. Verify that earlier frames remain unchanged after later mutations. For UI changes, inspect desktop and mobile layouts, keyboard focus, both themes and reduced motion. Run tests and the production build before opening a pull request.

Keep commits scoped. A feature branch might separate the algorithm and tests, renderer, educational content and final accessibility fixes.

## License

MIT for application source. Bundled fonts retain their SIL Open Font Licenses under `public/fonts/`.
