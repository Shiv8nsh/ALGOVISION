export type Trace = {
  compare(i: number, j: number): number
  swap(i: number, j: number): void
  write(i: number, value: number): void
  done(i: number): void
  select(i: number, message: string): void
  note(message: string): void
}
export function bubbleSort(a: number[], t: Trace) {
  for (let end = a.length - 1; end > 0; end--) {
    let changed = false
    for (let i = 0; i < end; i++) {
      if (t.compare(i, i + 1) > 0) {
        t.swap(i, i + 1)
        changed = true
      }
    }
    t.done(end)
    if (!changed) break
  }
}
export function selectionSort(a: number[], t: Trace) {
  for (let i = 0; i < a.length; i++) {
    let min = i
    for (let j = i + 1; j < a.length; j++) {
      if (t.compare(j, min) < 0) min = j
    }
    if (min !== i) t.swap(i, min)
    t.done(i)
  }
}
export function insertionSort(a: number[], t: Trace) {
  for (let i = 1; i < a.length; i++) {
    let j = i
    while (j > 0 && t.compare(j - 1, j) > 0) {
      t.swap(j - 1, j)
      j--
    }
  }
}
export function mergeSort(a: number[], t: Trace) {
  function sort(lo: number, hi: number) {
    if (hi - lo < 2) return
    const mid = Math.floor((lo + hi) / 2)
    sort(lo, mid)
    sort(mid, hi)
    const merged: number[] = []
    let i = lo,
      j = mid
    while (i < mid && j < hi) {
      if (t.compare(i, j) <= 0) merged.push(a[i++])
      else merged.push(a[j++])
    }
    merged.push(...a.slice(i, mid), ...a.slice(j, hi))
    merged.forEach((v, k) => t.write(lo + k, v))
  }
  sort(0, a.length)
}
export function quickSort(a: number[], t: Trace) {
  function sort(lo: number, hi: number) {
    if (lo >= hi) return
    t.select(hi, 'Use the last element as the pivot.')
    let p = lo
    for (let j = lo; j < hi; j++) {
      if (t.compare(j, hi) <= 0) t.swap(p++, j)
    }
    t.swap(p, hi)
    t.done(p)
    sort(lo, p - 1)
    sort(p + 1, hi)
  }
  sort(0, a.length - 1)
}
export function heapSort(a: number[], t: Trace) {
  function sink(i: number, end: number) {
    while (2 * i + 1 < end) {
      let child = 2 * i + 1
      if (child + 1 < end && t.compare(child, child + 1) < 0) child++
      if (t.compare(i, child) >= 0) break
      t.swap(i, child)
      i = child
    }
  }
  for (let i = Math.floor(a.length / 2) - 1; i >= 0; i--) sink(i, a.length)
  for (let end = a.length - 1; end > 0; end--) {
    t.swap(0, end)
    t.done(end)
    sink(0, end)
  }
}
export function countingSort(a: number[], t: Trace) {
  if (!a.length) return
  const min = Math.min(...a),
    max = Math.max(...a)
  const counts = Array(max - min + 1).fill(0)
  a.forEach((v, i) => {
    counts[v - min]++
    t.select(i, 'Count occurrence of ' + v + '.')
  })
  let i = 0
  counts.forEach((count, key) => {
    while (count-- > 0) t.write(i++, key + min)
  })
}
export function radixSort(a: number[], t: Trace) {
  if (!a.length) return
  const min = Math.min(...a),
    range = Math.max(...a) - min
  for (let place = 1; place <= range; place *= 10) {
    const buckets: number[][] = Array.from({ length: 10 }, () => [])
    a.forEach((v, i) => {
      const digit = Math.floor((v - min) / place) % 10
      buckets[digit].push(v)
      t.select(i, 'Place ' + v + ' in bucket ' + digit + '.')
    })
    buckets.flat().forEach((v, i) => t.write(i, v))
  }
}
