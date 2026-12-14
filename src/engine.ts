import type { Algo } from './catalog'
import type { Trace } from './algorithms/sorting'
export type Options = {
  name: string
  target: number
  op: string
  edges: number[][]
  start: number
  goal: number
  texts?: string[]
  profits?: number[]
  offset?: number
}
export type Frame = {
  interval?: number[]
  links?: number[][]
  values: number[]
  active: number[]
  done: number[]
  kind: string
  title: string
  message: string
  line: number
  comparisons: number
  swaps: number
  writes: number
}
export type Context = Trace & {
  links?: number[][]
  line: number
  at(n: number): Context
  options: Options
  state(v: number[], active: number[], msg: string): void
  probe(i: number, target: number, lo: number, hi: number): number
}
export const initial = [48, 26, 72, 38, 86, 58, 19, 65, 42, 78, 31, 54]
export const defaultEdges = [
  [0, 1, 4],
  [0, 2, 2],
  [1, 3, 3],
  [2, 3, 1],
  [2, 4, 6],
  [3, 5, 5],
  [4, 5, 1],
]
export function trace(alg: Algo, input: number[], options: Options): Frame[] {
  const a = [...input],
    frames: Frame[] = [],
    finished = new Set<number>()
  let comparisons = 0,
    swaps = 0,
    writes = 0,
    values = a
  let interval: number[] | undefined
  const add = (
    kind: string,
    title: string,
    message: string,
    active: number[] = [],
  ) =>
    frames.push({
      interval,
      links: t.links?.map((e) => [...e]),
      values: [...values],
      active: [...active],
      done: [...finished],
      kind,
      title,
      message,
      line: t.line,
      comparisons,
      swaps,
      writes,
    })
  const t: Context = {
    line: 0,
    at(n) {
      this.line = n
      return this
    },
    options,
    compare(i, j) {
      comparisons++
      add(
        'compare',
        'Compare elements',
        'Compare ' +
          a[i] +
          ' and ' +
          a[j] +
          ' at indices ' +
          i +
          ' and ' +
          j +
          '.',
        [i, j],
      )
      return a[i] - a[j]
    },
    swap(i, j) {
      if (i === j) return
      const l = a[i],
        r = a[j]
      ;[a[i], a[j]] = [r, l]
      swaps++
      writes += 2
      add(
        'swap',
        'Swap elements',
        'Exchange ' + l + ' and ' + r + ' at indices ' + i + ' and ' + j + '.',
        [i, j],
      )
    },
    write(i, v) {
      a[i] = v
      writes++
      add('selected', 'Write value', 'Write ' + v + ' at index ' + i + '.', [i])
    },
    select(i, m) {
      add('selected', 'Select element', m, [i])
    },
    done(i) {
      finished.add(i)
      add(
        'done',
        'Position settled',
        a[i] + ' is in its final sorted position.',
        [i],
      )
    },
    probe(i, target, lo, hi) {
      interval = [lo, hi]
      comparisons++
      add(
        'compare',
        'Probe index ' + i,
        'Compare ' +
          a[i] +
          ' with target ' +
          target +
          ' in the interval [' +
          lo +
          ', ' +
          hi +
          '].',
        [i],
      )
      return a[i] - target
    },
    note(m) {
      add('selected', 'Execution note', m)
    },
    state(v, active, msg) {
      values = v
      add('selected', 'Inspect state', msg, active)
    },
  }
  if (
    (alg.group === 'Recursion' && alg.layout !== 'board') ||
    alg.name.endsWith('heap') ||
    alg.layout === 'bst'
  )
    values = []
  add(
    'neutral',
    'Ready to run',
    'Input loaded. Step forward to inspect the first operation.',
  )
  const result = alg.run(a, t, options.target)
  if (alg.group === 'Sorting') a.forEach((_, i) => finished.add(i))
  if (typeof result === 'number' && result >= 0) finished.add(result)
  interval = undefined
  t.line = alg.code.split('\n').length - 1
  add(
    'done',
    'Execution complete',
    alg.group === 'Sorting'
      ? 'All ' + a.length + ' elements are in ascending order.'
      : typeof result === 'number'
        ? result < 0
          ? 'Target was not found.'
          : 'Target found at index ' + result + '.'
        : frames.at(-1)!.message,
  )
  return frames
}
export function parseValues(value: string) {
  if (!value.trim()) return []
  const tokens = value.trim().split(/[\s,]+/)
  if (
    tokens.length > 24 ||
    tokens.some((s) => !/^[-+]?\d+$/.test(s) || Math.abs(Number(s)) > 999)
  )
    throw Error('Enter up to 24 integers between −999 and 999.')
  return tokens.map(Number)
}
