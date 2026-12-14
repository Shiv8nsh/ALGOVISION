import type { Context } from '../engine'
export function gridSearch(input: number[], t: Context) {
  const width = Math.sqrt(input.length),
    goal = input.length - 1,
    grid = [...input]
  const g = grid.map(() => Infinity),
    parent = grid.map(() => -1),
    open = [0],
    closed = new Set<number>()
  const h = (i: number) =>
    width - 1 - (i % width) + width - 1 - Math.floor(i / width)
  if (grid[0] || grid[goal]) {
    t.note('The entrance or exit is blocked.')
    return
  }
  g[0] = 0
  while (open.length) {
    if (t.options.name === 'A* pathfinding')
      open.sort((a, b) => g[b] + h(b) - (g[a] + h(a)))
    const i = open.pop()!
    if (closed.has(i)) continue
    closed.add(i)
    t.state(grid, [i], 'Visit cell ' + i + ' at distance ' + g[i] + '.')
    if (i === goal) {
      const path = [i]
      while (path[0] !== 0) path.unshift(parent[path[0]])
      t.state(
        grid,
        path,
        'Path · ' + path.join(' → ') + '. Length ' + (path.length - 1) + '.',
      )
      return
    }
    const x = i % width,
      y = Math.floor(i / width)
    for (const [cx, cy] of [
      [x + 1, y],
      [x, y + 1],
      [x - 1, y],
      [x, y - 1],
    ]) {
      if (cx < 0 || cy < 0 || cx >= width || cy >= width) continue
      const j = cy * width + cx
      if (!grid[j] && !closed.has(j) && g[i] + 1 < g[j]) {
        g[j] = g[i] + 1
        parent[j] = i
        open.push(j)
      }
    }
  }
  t.note('Exit is unreachable.')
}
export function sudoku(input: number[], t: Context) {
  const a = [...input]
  let attempts = 0,
    limited = false
  function allowed(i: number, v: number) {
    const row = Math.floor(i / 9),
      col = i % 9
    for (let k = 0; k < 9; k++) {
      const box =
        (3 * Math.floor(row / 3) + Math.floor(k / 3)) * 9 +
        3 * Math.floor(col / 3) +
        (k % 3)
      if (a[row * 9 + k] === v || a[k * 9 + col] === v || a[box] === v)
        return false
    }
    return true
  }
  function solve(): boolean {
    if (++attempts > 4000) {
      limited = true
      return false
    }
    let i = -1,
      choices: number[] = []
    for (let j = 0; j < 81; j++)
      if (!a[j]) {
        const valid = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((v) => allowed(j, v))
        if (i < 0 || valid.length < choices.length) {
          i = j
          choices = valid
        }
      }
    if (i < 0) return true
    for (const v of choices) {
      a[i] = v
      t.state(
        a,
        [i],
        'Place ' +
          v +
          ' at row ' +
          (Math.floor(i / 9) + 1) +
          ', column ' +
          ((i % 9) + 1) +
          '.',
      )
      if (solve()) return true
      if (limited) return false
      a[i] = 0
      t.state(a, [i], 'Backtrack from cell ' + i + '.')
    }
    return false
  }
  t.note(
    solve()
      ? 'Board solved.'
      : limited
        ? 'Trace limit reached. Try a board with more givens.'
        : 'No solution exists.',
  )
}
export function circularQueue(input: number[], t: Context) {
  const buffer = Array(8).fill(NaN)
  let front = 0,
    size = 0
  for (const value of input) {
    if (size === 8) {
      t.note('The buffer is full.')
      break
    }
    const tail = (front + size) % 8
    buffer[tail] = value
    size++
    t.state(buffer, [tail], 'Enqueue ' + value + ' in slot ' + tail + '.')
  }
  for (let k = 0; k < (t.options.offset || 0) && size; k++) {
    buffer[front] = NaN
    front = (front + 1) % 8
    size--
    t.state(buffer, [front], 'Dequeue and advance the front to ' + front + '.')
  }
  if (t.options.op === 'Enqueue') {
    if (size === 8) {
      t.note('The buffer is full.')
      return
    }
    const tail = (front + size) % 8
    buffer[tail] = t.options.target
    t.state(
      buffer,
      [tail],
      'Enqueue at (' + front + ' + ' + size + ') mod 8 = ' + tail + '.',
    )
  } else if (size) {
    buffer[front] = NaN
    front = (front + 1) % 8
    t.state(buffer, [front], 'Dequeue; front advances to slot ' + front + '.')
  } else t.note('The queue is empty.')
}
