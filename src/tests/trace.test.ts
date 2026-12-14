import { describe, it, expect } from 'vitest'
import { catalog } from '../catalog'
import { trace, parseValues, defaultEdges } from '../engine'
import type { Options } from '../engine'
function run(name: string, input: number[], extra: Partial<Options> = {}) {
  const alg = catalog.find((a) => a.name === name)!
  return trace(alg, input, {
    name,
    target: 4,
    op: 'Build',
    start: 0,
    goal: 2,
    edges: defaultEdges,
    ...extra,
  })
}
describe('sorting', () => {
  for (const a of catalog.filter((a) => a.group === 'Sorting'))
    for (const input of [
      [],
      [4],
      [2, 2, -3, 0, 9, -3],
      [0, 0, 0],
      [9, 8, 7, 6, 5],
    ])
      it(a.name + ' / ' + input, () => {
        const original = [...input],
          f = run(a.name, input)
        expect(f.at(-1)!.values).toEqual([...input].sort((a, b) => a - b))
        expect(input).toEqual(original)
        expect(f[0].values).toEqual(original)
        expect(
          f.every((x) => x.active.every((i) => i >= 0 && i < input.length)),
        ).toBe(true)
      })
  it('maps bubble comparisons to the actual source line', () => {
    const a = catalog[0],
      f = run(a.name, [4, 3])
    expect(a.code.split('\n')[f[1].line]).toContain('t.compare')
    expect(f.at(-1)!.swaps).toBe(1)
  })
})
describe('searching', () => {
  for (const a of catalog.filter((a) => a.group === 'Searching'))
    for (const input of [[], [4], [1, 1, 1], [-5, 2, 4, 4, 9]])
      it(a.name + ' / ' + input, () => {
        const f = run(a.name, input).at(-1)!
        if (input.includes(4)) expect(input[f.done[0]]).toBe(4)
        else expect(f.message).toContain('not found')
      })
})
it('rejects malformed and oversized arrays', () => {
  for (const v of ['1.1', '1,NaN', '1e3', '1000', Array(26).fill(1).join(',')])
    expect(() => parseValues(v)).toThrow()
  expect(parseValues('')).toEqual([])
})
it('detects unreachable vertices and cycles', () => {
  expect(
    run('Dijkstra', [0, 1, 2], { edges: [[0, 1, 4]] }).at(-1)!.message,
  ).toContain('unreachable')
  expect(
    run('Bellman–Ford', [0, 1, 2], {
      edges: [
        [0, 1, 1],
        [1, 0, -3],
      ],
    }).at(-1)!.message,
  ).toContain('negative cycle')
  expect(
    run('Topological sort', [0, 1], {
      edges: [
        [0, 1, 1],
        [1, 0, 1],
      ],
    }).at(-1)!.message,
  ).toContain('Cycle')
})
it('chooses a cheaper indirect route', () =>
  expect(
    run('Dijkstra', [0, 1, 2], {
      edges: [
        [0, 2, 6],
        [0, 1, 2],
        [1, 2, 1],
      ],
    }).at(-1)!.message,
  ).toContain('cost 3'))
it('reconstructs DP solutions', () => {
  expect(
    run('Coin change', [1, 3, 4], { target: 6 }).at(-1)!.message,
  ).toContain('2 (3 + 3)')
  expect(
    run('0/1 knapsack', [2, 3, 4], { target: 5, profits: [4, 5, 6] }).at(-1)!
      .message,
  ).toContain('Optimal value 9')
  expect(
    run('Edit distance', [], { texts: ['kitten', 'sitting'] }).at(-1)!.message,
  ).toContain('distance 3')
  expect(
    run('Longest common subsequence', [], { texts: ['ACE', 'ABCDE'] }).at(-1)!
      .message,
  ).toContain('ACE')
})
it('balances an AVL tree and preserves ordering after deletion', () => {
  const r = run('AVL tree', [30, 20, 10])
  expect(r.at(-1)!.values).toEqual([20, 10, 30])
  expect(
    run('AVL tree', [30, 20, 10], { op: 'Delete', target: 20 }).at(-1)!.values,
  ).toEqual([30, 10])
})
it('detects backtracking failures and finds valid boards', () => {
  expect(run('N-Queens', [], { target: 3 }).at(-1)!.message).toContain(
    'No solution',
  )
  expect(run('N-Queens', [], { target: 4 }).at(-1)!.values).toHaveLength(4)
  expect(run('A* pathfinding', [0, 0, 1, 0]).at(-1)!.message).toContain(
    'Length 2',
  )
})
it('wraps a circular queue into the first slot', () => {
  const f = run('Circular queue', [1, 2, 3, 4, 5, 6, 7, 8], {
    op: 'Enqueue',
    target: 9,
    offset: 2,
  }).at(-1)!
  expect(f.values[0]).toBe(9)
  expect(f.values[1]).toBeNaN()
})
it('generates finite traces for every catalog entry', () => {
  for (const a of catalog) {
    let d = [0, 1, 2, 3, 4, 5]
    if (a.name === 'Sudoku solver')
      d =
        '530070000600195000098000060800060003400803001700020006060000280000419005000080079'
          .split('')
          .map(Number)
    else if (a.layout === 'board') d = [0, 0, 1, 0]
    else if (a.name === 'Coin change') d = [1, 2, 3]
    const f = run(a.name, d)
    expect(f.length).toBeGreaterThan(1)
    expect(
      f.every((x) => x.line >= 0 && x.line < a.code.split('\n').length),
    ).toBe(true)
  }
})

for (const name of [
  'Singly linked list',
  'Doubly linked list',
  'Circular linked list',
]) {
  it('preserves links for ' + name, () => {
    for (const [op, expected] of [
      ['Remove front', [2, 3]],
      ['Remove back', [1, 2]],
      ['Prepend', [4, 1, 2, 3]],
      ['Append', [1, 2, 3, 4]],
    ] as const)
      expect(run(name, [1, 2, 3], { op }).at(-1)!.values).toEqual(expected)
    expect(run(name, [1], { op: 'Remove back' }).at(-1)!.values).toEqual([])
  })
}
