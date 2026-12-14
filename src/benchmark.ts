import type { Algo } from './catalog'
import type { Context } from './engine'
// Use the same sorting functions, with snapshot capture disabled.
export function measureSort(alg: Algo, data: number[]) {
  let values: number[] = []
  const noop = () => {}
  const t: Partial<Context> = {
    at() {
      return this as Context
    },
    select: noop,
    done: noop,
    note: noop,
    compare(i, j) {
      return values[i] - values[j]
    },
    swap(i, j) {
      ;[values[i], values[j]] = [values[j], values[i]]
    },
    write(i, v) {
      values[i] = v
    },
  }
  const runs = 256,
    inputs = Array.from({ length: runs }, () => [...data])
  const start = performance.now()
  for (const input of inputs) {
    values = input
    alg.run(values, t as Context, 0)
  }
  return (performance.now() - start) / runs
}
