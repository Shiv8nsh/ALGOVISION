import type { Context } from '../engine'
type Node = { v: number; l: Node | null; r: Node | null; h: number }
export function searchTree(input: number[], t: Context) {
  let root: Node | null = null
  const avl = t.options.name === 'AVL tree'
  const height = (n: Node | null) => n?.h || 0
  function update(n: Node) {
    n.h = 1 + Math.max(height(n.l), height(n.r))
    return n
  }
  function left(n: Node) {
    const y = n.r!
    n.r = y.l
    y.l = update(n)
    return update(y)
  }
  function right(n: Node) {
    const y = n.l!
    n.l = y.r
    y.r = update(n)
    return update(y)
  }
  function balance(n: Node) {
    update(n)
    if (avl && height(n.l) - height(n.r) > 1) {
      if (height(n.l!.r) > height(n.l!.l)) n.l = left(n.l!)
      t.note('Rotate right at ' + n.v + ' to restore balance.')
      return right(n)
    }
    if (avl && height(n.r) - height(n.l) > 1) {
      if (height(n.r!.l) > height(n.r!.r)) n.r = right(n.r!)
      t.note('Rotate left at ' + n.v + ' to restore balance.')
      return left(n)
    }
    return n
  }
  function insert(n: Node | null, v: number): Node {
    if (!n) return { v, l: null, r: null, h: 1 }
    if (v < n.v) n.l = insert(n.l, v)
    if (v > n.v) n.r = insert(n.r, v)
    return balance(n)
  }
  function remove(n: Node | null, v: number): Node | null {
    if (!n) return null
    if (v < n.v) n.l = remove(n.l, v)
    else if (v > n.v) n.r = remove(n.r, v)
    else {
      if (!n.l || !n.r) return n.l || n.r
      let next = n.r
      while (next.l) next = next.l
      n.v = next.v
      n.r = remove(n.r, next.v)
    }
    return balance(n)
  }
  function show(value: number, msg: string) {
    const values: number[] = [],
      edges: number[][] = []
    function collect(n: Node | null, parent: number, depth: number): void {
      if (!n) return
      const i = values.push(n.v) - 1
      if (parent >= 0) edges.push([parent, i])
      collect(n.l, i, depth + 1)
      collect(n.r, i, depth + 1)
    }
    collect(root, -1, 0)
    t.links = edges
    t.state(values, [values.indexOf(value)], msg)
  }
  for (const v of input) {
    root = insert(root, v)
    show(v, 'Insert key ' + v + '; duplicate keys share one node.')
  }
  const target = t.options.target
  if (t.options.op === 'Insert') {
    root = insert(root, target)
    show(target, 'Insert key ' + target + '.')
  }
  if (t.options.op === 'Delete') {
    root = remove(root, target)
    show(target, 'Remove key ' + target + ' if present.')
  }
  if (t.options.op === 'Search') {
    let n: Node | null = root
    while (n) {
      show(n.v, 'Compare target ' + target + ' with ' + n.v + '.')
      if (n.v === target) return
      n = target < n.v ? n.l : n.r
    }
    t.note('Target is absent.')
  }
}
export function chaining(keys: number[], t: Context) {
  const bins: number[][] = Array.from({ length: 7 }, () => [])
  for (const key of keys) {
    const h = ((key % 7) + 7) % 7
    if (!bins[h].includes(key)) bins[h].push(key)
    t.state(
      bins.map((b) => b.length),
      [h],
      'Bucket ' + h + ' · ' + bins[h].join(' → '),
    )
  }
}
export function allPairs(a: number[], t: Context) {
  const d = a.map((i) => a.map((j) => (i === j ? 0 : Infinity)))
  for (const [u, v, w] of t.options.edges) d[u][v] = Math.min(d[u][v], w)
  for (const k of a)
    for (const i of a)
      for (const j of a) {
        if (d[i][k] + d[k][j] < d[i][j]) {
          d[i][j] = d[i][k] + d[k][j]
          t.state(
            a,
            [i, k, j],
            'Improve ' +
              i +
              ' → ' +
              j +
              ' via ' +
              k +
              ' to distance ' +
              d[i][j] +
              '.',
          )
        }
      }
  const { start, goal } = t.options
  t.note(
    a.some(
      (k) => d[start][k] < Infinity && d[k][k] < 0 && d[k][goal] < Infinity,
    )
      ? 'A negative cycle makes this distance unbounded.'
      : 'Distance ' + start + ' → ' + goal + ' · ' + d[start][goal],
  )
}
export function spanning(a: number[], t: Context) {
  const edges = [...t.options.edges].sort((a, b) => a[2] - b[2])
  const parent = [...a],
    seen = new Set([t.options.start])
  let total = 0,
    count = 0
  function root(i: number): number {
    return parent[i] === i ? i : root(parent[i])
  }
  function take(u: number, v: number, w: number) {
    total += w
    count++
    t.state(
      a,
      [u, v],
      'Add edge ' +
        u +
        ' — ' +
        v +
        ' with weight ' +
        w +
        '. Total ' +
        total +
        '.',
    )
  }
  if (t.options.name === 'Kruskal') {
    for (const [u, v, w] of edges)
      if (root(u) !== root(v)) {
        parent[root(u)] = root(v)
        take(u, v, w)
      }
  } else {
    while (seen.size < a.length) {
      const edge = edges.find(([u, v]) => seen.has(u) !== seen.has(v))
      if (!edge) {
        seen.add(a.find((v) => !seen.has(v))!)
        continue
      }
      const [u, v, w] = edge
      seen.add(u)
      seen.add(v)
      take(u, v, w)
    }
  }
  t.note(
    (count === a.length - 1 ? 'Spanning tree' : 'Spanning forest') +
      ' · total weight ' +
      total +
      '.',
  )
}
export function hanoi(_: number[], t: Context) {
  const rods = Array(t.options.target).fill(0)
  function move(n: number, from: number, to: number, spare: number) {
    if (n === 0) return
    move(n - 1, from, spare, to)
    rods[n - 1] = to
    t.state(
      rods,
      [n - 1],
      'Move disk ' + n + ' from peg ' + from + ' to peg ' + to + '.',
    )
    move(n - 1, spare, to, from)
  }
  move(rods.length, 0, 2, 1)
}
export function queens(_: number[], t: Context) {
  const n = t.options.target,
    cols: number[] = []
  function place(r: number): boolean {
    if (r === n) return true
    for (let c = 0; c < n; c++) {
      if (cols.some((v, i) => v === c || Math.abs(v - c) === r - i)) continue
      cols.push(c)
      t.state(cols, [r], 'Place queen in row ' + r + ', column ' + c + '.')
      if (place(r + 1)) return true
      cols.pop()
      t.state(cols, [], 'Backtrack from row ' + r + '.')
    }
    return false
  }
  t.note(place(0) ? 'All queens placed.' : 'No solution for this board size.')
}
export function stringDP(_: number[], t: Context) {
  const [a, b] = t.options.texts || ['TRACE', 'TRACK']
  const edit = t.options.name === 'Edit distance'
  const dp = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) =>
      edit ? (i === 0 ? j : j === 0 ? i : 0) : 0,
    ),
  )
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      const match = a[i - 1] === b[j - 1]
      dp[i][j] = match
        ? dp[i - 1][j - 1] + (edit ? 0 : 1)
        : edit
          ? 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])
          : Math.max(dp[i - 1][j], dp[i][j - 1])
      t.state(
        dp[i],
        [j],
        'Row ' +
          i +
          ' (' +
          a[i - 1] +
          '), column ' +
          j +
          ' (' +
          b[j - 1] +
          ') · ' +
          dp[i][j],
      )
    }
  let i = a.length,
    j = b.length
  const path: string[] = []
  while (i || j) {
    if (i && j && a[i - 1] === b[j - 1]) {
      path.unshift(edit ? 'keep ' + a[i - 1] : a[i - 1])
      i--
      j--
    } else if (edit && i && j && dp[i][j] === dp[i - 1][j - 1] + 1) {
      path.unshift('replace ' + a[i - 1] + ' with ' + b[j - 1])
      i--
      j--
    } else if (
      i &&
      (!j ||
        (edit ? dp[i][j] === dp[i - 1][j] + 1 : dp[i - 1][j] >= dp[i][j - 1]))
    ) {
      if (edit) path.unshift('delete ' + a[i - 1])
      i--
    } else {
      if (edit) path.unshift('insert ' + b[j - 1])
      j--
    }
  }
  t.note(
    (edit ? 'Edit distance ' : 'LCS length ') +
      dp[a.length][b.length] +
      ' · ' +
      path.join(edit ? ', ' : ''),
  )
}
export function knapsack(weights: number[], t: Context) {
  const cap = t.options.target,
    values = t.options.profits || weights
  const dp = Array.from({ length: weights.length + 1 }, () =>
    Array(cap + 1).fill(0),
  )
  for (let i = 1; i <= weights.length; i++)
    for (let c = 0; c <= cap; c++) {
      dp[i][c] = dp[i - 1][c]
      if (weights[i - 1] <= c)
        dp[i][c] = Math.max(
          dp[i][c],
          values[i - 1] + dp[i - 1][c - weights[i - 1]],
        )
      t.state(
        dp[i],
        [c],
        'Item ' + i + ', capacity ' + c + ' · best value ' + dp[i][c] + '.',
      )
    }
  let c = cap
  const picked: number[] = []
  for (let i = weights.length; i > 0; i--)
    if (dp[i][c] !== dp[i - 1][c]) {
      picked.unshift(i)
      c -= weights[i - 1]
    }
  t.note(
    'Optimal value ' +
      dp[weights.length][cap] +
      ' · items ' +
      picked.join(', ') +
      '.',
  )
}
