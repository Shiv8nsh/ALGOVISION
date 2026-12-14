export const bubbleCode: Record<string, string> = {
  Python: `def bubble_sort(a):
    for end in range(len(a) - 1, 0, -1):
        changed = False
        for i in range(end):
            if a[i] > a[i + 1]:
                a[i], a[i + 1] = a[i + 1], a[i]
                changed = True
        if not changed:
            break
    return a`,
  JavaScript: `function bubbleSort(a) {
  for (let end = a.length - 1; end > 0; end--) {
    let changed = false;
    for (let i = 0; i < end; i++) {
      if (a[i] > a[i + 1]) {
        [a[i], a[i + 1]] = [a[i + 1], a[i]];
        changed = true;
      }
    }
    if (!changed) break;
  }
  return a;
}`,
  Java: `static void bubbleSort(int[] a) {
  for (int end = a.length - 1; end > 0; end--) {
    boolean changed = false;
    for (int i = 0; i < end; i++) {
      if (a[i] > a[i + 1]) {
        int tmp = a[i];
        a[i] = a[i + 1];
        a[i + 1] = tmp;
        changed = true;
      }
    }
    if (!changed) break;
  }
}`,
  'C++': `void bubbleSort(std::vector<int>& a) {
  for (int end = int(a.size()) - 1; end > 0; --end) {
    bool changed = false;
    for (int i = 0; i < end; ++i) {
      if (a[i] > a[i + 1]) {
        std::swap(a[i], a[i + 1]);
        changed = true;
      }
    }
    if (!changed) break;
  }
}`,
  Pseudocode: `procedure bubbleSort(A)
  for end from length(A) − 1 down to 1
    changed ← false
    for i from 0 to end − 1
      if A[i] > A[i + 1]
        swap A[i] and A[i + 1]
        changed ← true
    if changed = false
      break
  return A`,
}
export function highlightLine(
  kind: string,
  title: string,
  lang: string,
  lines: number,
) {
  if (title === 'Execution complete') return lines - 1
  if (kind === 'compare') return 4
  if (kind === 'swap') return 5
  if (kind === 'done')
    return lang === 'Java'
      ? 11
      : lang === 'JavaScript' || lang === 'C++'
        ? 9
        : 7
  return 0
}
