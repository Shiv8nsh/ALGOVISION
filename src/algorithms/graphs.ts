import type { Context } from '../engine'
export function graphWalk(a: number[], t: Context) {
  const { edges, start, name } = t.options
  const seen = new Set<number>()
  const frontier = [start]
  while (frontier.length) {
    const v =
      name === 'Breadth-first search' ? frontier.shift()! : frontier.pop()!
    if (seen.has(v)) continue
    seen.add(v)
    t.state(a, [v], 'Visit ' + v + '. Order · ' + [...seen].join(' → '))
    const next = edges.filter(([u]) => u === v).map(([, w]) => w)
    if (name === 'Depth-first search') next.reverse()
    for (const w of next) if (!seen.has(w)) frontier.push(w)
  }
}
export function shortestPath(a: number[], t: Context) {
  const { edges, start, goal, name } = t.options
  const dist = a.map(() => Infinity),
    parent = a.map(() => -1)
  dist[start] = 0
  function relax(u: number, v: number, w: number) {
    if (dist[u] + w >= dist[v]) return false
    dist[v] = dist[u] + w
    parent[v] = u
    t.state(
      a,
      [u, v],
      'Distance to ' + v + ' is now ' + dist[v] + ' via ' + u + '.',
    )
    return true
  }
  if (name === 'Bellman–Ford') {
    for (let pass = 1; pass < a.length; pass++) {
      let changed = false
      for (const [u, v, w] of edges) if (relax(u, v, w)) changed = true
      if (!changed) break
    }
    if (edges.some(([u, v, w]) => dist[u] + w < dist[v])) {
      t.note(
        'A reachable negative cycle prevents a finite shortest-path solution.',
      )
      return
    }
  } else {
    const settled = new Set<number>()
    while (settled.size < a.length) {
      let v = -1
      for (const u of a)
        if (!settled.has(u) && (v < 0 || dist[u] < dist[v])) v = u
      if (!Number.isFinite(dist[v])) break
      settled.add(v)
      t.state(a, [v], 'Settle vertex ' + v + ' at distance ' + dist[v] + '.')
      for (const [u, w, cost] of edges) if (u === v) relax(u, w, cost)
    }
  }
  if (!Number.isFinite(dist[goal])) {
    t.note('Destination is unreachable.')
    return
  }
  const path = [goal]
  while (path[0] !== start) path.unshift(parent[path[0]])
  t.state(
    a,
    path,
    'Shortest path · ' + path.join(' → ') + ' · cost ' + dist[goal],
  )
}
export function topological(a: number[], t: Context) {
  const degree = a.map(() => 0)
  for (const [, v] of t.options.edges) degree[v]++
  const queue = a.filter((v) => degree[v] === 0),
    order: number[] = []
  while (queue.length) {
    const v = queue.shift()!
    order.push(v)
    t.state(
      a,
      [v],
      'Remove a vertex with no remaining prerequisites · ' + order.join(' → '),
    )
    for (const [u, w] of t.options.edges)
      if (u === v && --degree[w] === 0) queue.push(w)
  }
  if (order.length < a.length)
    t.note('Cycle detected. A topological ordering is impossible.')
}
