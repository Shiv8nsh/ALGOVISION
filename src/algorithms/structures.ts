import type { Context } from '../engine'
export function linearStructure(input: number[], t: Context) {
  const a = [...input]
  const { op, target } = t.options
  if (op === 'Traverse' || op === 'Search') {
    for (let i = 0; i < a.length; i++) {
      t.state(a, [i], 'Visit ' + a[i] + ' at index ' + i + '.')
      if (op === 'Search' && a[i] === target) return
    }
    if (op === 'Search') t.note('Target is absent.')
  } else if (op === 'Push' || op === 'Enqueue' || op === 'Append') {
    a.push(target)
    t.state(a, [a.length - 1], 'Append ' + target + ' at the back.')
  } else if (op === 'Prepend') {
    a.unshift(target)
    t.state(a, [0], 'Insert ' + target + ' at the front.')
  } else if (a.length) {
    const back = op === 'Pop' || op === 'Remove back'
    const i = back ? a.length - 1 : 0
    t.state(a, [i], 'Select ' + a[i] + ' for removal.')
    const value = back ? a.pop() : a.shift()
    t.state(a, [], 'Removed ' + value + '.')
  } else t.note('The structure is empty.')
}
export function heapBuild(input: number[], t: Context) {
  const a: number[] = []
  for (const value of input) {
    let i = a.push(value) - 1
    t.state(a, [i], 'Insert ' + value + ' at the next leaf.')
    while (i > 0) {
      const p = Math.floor((i - 1) / 2)
      t.state(a, [i, p], 'Compare child and parent.')
      if (t.options.name === 'Min heap' ? a[p] <= a[i] : a[p] >= a[i]) break
      ;[a[p], a[i]] = [a[i], a[p]]
      t.state(a, [p, i], 'Move ' + value + ' toward the root.')
      i = p
    }
  }
}
export function treeTraversal(a: number[], t: Context) {
  const order: number[] = []
  function visit(i: number) {
    order.push(a[i])
    t.state(a, [i], 'Traversal order · ' + order.join(' → '))
  }
  function walk(i: number) {
    if (i >= a.length) return
    if (t.options.name === 'Preorder traversal') visit(i)
    walk(2 * i + 1)
    if (t.options.name === 'Inorder traversal') visit(i)
    walk(2 * i + 2)
    if (t.options.name === 'Postorder traversal') visit(i)
  }
  if (['Level order traversal', 'Binary tree'].includes(t.options.name))
    a.forEach((_, i) => visit(i))
  else walk(0)
}
export function hashTable(keys: number[], t: Context) {
  const size = 17
  const table: number[] = Array(size).fill(NaN)
  for (const key of keys) {
    const hash = ((key % size) + size) % size
    let inserted = false
    for (let k = 0; k < size; k++) {
      const mode = t.options.name
      const offset =
        mode === 'Quadratic probing'
          ? k * k
          : mode === 'Double hashing'
            ? k * (1 + (((key % 16) + 16) % 16))
            : k
      const i = (hash + offset) % size
      t.state(table, [i], 'Probe slot ' + i + ' for key ' + key + '.')
      if (Number.isNaN(table[i]) || table[i] === key) {
        table[i] = key
        t.state(table, [i], 'Store ' + key + ' in slot ' + i + '.')
        inserted = true
        break
      }
    }
    if (!inserted) t.note('No reachable empty slot for ' + key + '.')
  }
}

type Link = { value: number; next: Link | null; previous: Link | null }
export function linkedList(input: number[], t: Context) {
  let head: Link | null = null,
    tail: Link | null = null
  const doubly = t.options.name === 'Doubly linked list',
    circular = t.options.name === 'Circular linked list'
  function append(value: number) {
    const node: Link = {
      value,
      next: circular ? head : null,
      previous: doubly ? tail : null,
    }
    if (tail) tail.next = node
    else head = node
    tail = node
    if (circular) tail.next = head
  }
  function values() {
    const result: number[] = []
    let node = head
    if (node)
      do {
        result.push(node.value)
        node = node.next
      } while (node && node !== head)
    return result
  }
  input.forEach(append)
  const { op, target } = t.options
  if (op === 'Append') {
    append(target)
    const v = values()
    t.state(v, [v.length - 1], 'Link the new tail containing ' + target + '.')
    return
  }
  if (op === 'Prepend') {
    const node: Link = { value: target, next: head, previous: null }
    if (doubly && head) (head as Link).previous = node
    head = node
    if (!tail) tail = head
    if (circular) tail.next = head
    t.state(values(), [0], 'Set the head to ' + target + '.')
    return
  }
  if (!head || !tail) {
    t.note('The list is empty.')
    return
  }
  if (op === 'Remove front') {
    head = head === tail ? null : (head as Link).next
    if (doubly && head) head.previous = null
    if (!head) tail = null
    else if (circular) (tail as Link).next = head
    t.state(values(), [], 'Remove the head and update the front link.')
  } else if (op === 'Remove back') {
    if (head === tail) {
      head = null
      tail = null
    } else {
      let previous: Link = doubly ? (tail as Link).previous! : head
      while (previous.next !== tail) previous = previous.next!
      previous.next = circular ? head : null
      tail = previous
    }
    t.state(values(), [], 'Remove the tail and reconnect the last node.')
  } else {
    let node: Link | null = head as Link,
      index = 0
    const sequence = values()
    do {
      t.state(sequence, [index++], 'Visit node ' + node.value + '.')
      if (op === 'Search' && node.value === target) return
      node = node.next
    } while (node && node !== head)
    if (op === 'Search') t.note('Target is absent.')
  }
}
export function tableOperations(input: number[], t: Context) {
  const table = new Map<number, number>()
  for (const key of input) table.set(key, key)
  const { target, op } = t.options
  if (op === 'Insert') table.set(target, target)
  if (op === 'Delete') table.delete(target)
  const keys = [...table.keys()],
    index = keys.indexOf(target)
  t.state(
    keys,
    index < 0 ? [] : [index],
    op === 'Search'
      ? table.has(target)
        ? 'Key is present.'
        : 'Key is absent.'
      : 'Stored keys in insertion order · ' + keys.join(', '),
  )
}
