import type { Trace } from './sorting'
type SearchTrace = Trace & {
  probe(i: number, target: number, lo: number, hi: number): number
}
export function linearSearch(a: number[], t: SearchTrace, target: number) {
  for (let i = 0; i < a.length; i++) {
    if (t.probe(i, target, i, a.length - 1) === 0) return i
  }
  return -1
}
export function binarySearch(a: number[], t: SearchTrace, target: number) {
  let lo = 0,
    hi = a.length - 1
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2)
    const delta = t.probe(mid, target, lo, hi)
    if (delta === 0) return mid
    if (delta < 0) lo = mid + 1
    else hi = mid - 1
  }
  return -1
}
export function jumpSearch(a: number[], t: SearchTrace, target: number) {
  const jump = Math.max(1, Math.floor(Math.sqrt(a.length)))
  let lo = 0
  while (lo < a.length) {
    const hi = Math.min(lo + jump, a.length) - 1
    if (t.probe(hi, target, lo, hi) >= 0) {
      for (let i = lo; i <= hi; i++) {
        if (t.probe(i, target, lo, hi) === 0) return i
      }
      break
    }
    lo = hi + 1
  }
  return -1
}
export function interpolationSearch(
  a: number[],
  t: SearchTrace,
  target: number,
) {
  let lo = 0,
    hi = a.length - 1
  while (lo <= hi && target >= a[lo] && target <= a[hi]) {
    const span = a[hi] - a[lo]
    const i = span ? lo + Math.floor(((target - a[lo]) * (hi - lo)) / span) : lo
    const delta = t.probe(i, target, lo, hi)
    if (delta === 0) return i
    if (delta < 0) lo = i + 1
    else hi = i - 1
  }
  return -1
}
