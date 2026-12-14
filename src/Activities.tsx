import { measureSort } from './benchmark'
import { useEffect, useMemo, useState } from 'react'
import { catalog, groups } from './catalog'
import { trace, initial, defaultEdges } from './engine'
import { Diagram } from './Diagram'
export type Stats = {
  seen: string[]
  completed: string[]
  marks: string[]
  right: number
  attempts: number
}
export const fresh: Stats = {
  seen: [],
  completed: [],
  marks: [],
  right: 0,
  attempts: 0,
}
const sorters = catalog.filter((a) => a.group === 'Sorting')
export function Arena() {
  const [left, L] = useState('Bubble sort'),
    [right, R] = useState('Insertion sort'),
    [data, D] = useState(initial),
    [step, S] = useState(0),
    [playing, P] = useState(false)
  const both = useMemo(
    () =>
      [left, right].map((n) => {
        const alg = sorters.find((a) => a.name === n)!,
          options = {
            name: n,
            target: 0,
            edges: defaultEdges,
            start: 0,
            goal: 5,
            op: '',
          }
        return {
          alg,
          options,
          ms: measureSort(alg, data),
          frames: trace(alg, data, options),
        }
      }),
    [left, right, data],
  )
  const end = Math.max(...both.map((b) => b.frames.length)) - 1
  useEffect(() => {
    if (!playing) return
    if (step >= end) {
      P(false)
      return
    }
    const id = setTimeout(() => S(step + 1), 350)
    return () => clearTimeout(id)
  }, [playing, step, end])
  return (
    <section className="activity">
      <h1>Algorithm Arena</h1>
      <p>
        Compare two sorting traces on the same input, one operation at a time.
      </p>
      <label>
        Dataset{' '}
        <select
          onChange={(e) => {
            const a = Array.from(
              { length: 12 },
              () => Math.floor(Math.random() * 80) + 10,
            )
            if (e.target.value !== 'Random') a.sort((x, y) => x - y)
            if (e.target.value === 'Reverse sorted') a.reverse()
            if (e.target.value === 'Nearly sorted') [a[3], a[4]] = [a[4], a[3]]
            D(a)
            S(0)
          }}
          defaultValue=""
        >
          <option disabled value="">
            Choose dataset
          </option>
          {['Random', 'Sorted', 'Reverse sorted', 'Nearly sorted'].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </label>
      <div className="arenaGrid">
        {both.map(({ alg, options, frames, ms }, i) => {
          const f = frames[Math.min(step, frames.length - 1)]
          return (
            <section key={i}>
              <select
                aria-label={'Algorithm ' + (i + 1)}
                value={alg.name}
                onChange={(e) => {
                  ;(i ? R : L)(e.target.value)
                  S(0)
                }}
              >
                {sorters.map((a) => (
                  <option key={a.name}>{a.name}</option>
                ))}
              </select>
              <Diagram f={f} alg={alg} options={options} domain={data} />
              <p>{f.message}</p>
              <dl>
                {[
                  ['Comparisons', f.comparisons],
                  ['Swaps', f.swaps],
                  ['Writes', f.writes],
                  ['Worst case', alg.time],
                  ['Mean run (256 trials)', (ms * 1000).toFixed(2) + ' µs'],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )
        })}
      </div>
      <label>
        Trace step {step} / {end}
        <input
          aria-label="Arena timeline"
          type="range"
          min="0"
          max={end}
          value={step}
          onChange={(e) => S(+e.target.value)}
        />
      </label>
      <small>
        Timings include sorting and instrumentation calls. Trace capture,
        rendering and playback delays are excluded.
      </small>
      <p>
        <button
          onClick={() => {
            if (step >= end) S(0)
            P(!playing)
          }}
        >
          {playing ? 'Pause' : 'Play both'}
        </button>{' '}
        <button
          onClick={() => {
            P(false)
            S(0)
          }}
        >
          Reset
        </button>
      </p>{' '}
      <button disabled={step >= end} onClick={() => S(step + 1)}>
        Next step
      </button>
    </section>
  )
}
const questions = [
  [
    'Beginner',
    'Bubble sort compares [7, 3] in ascending order. What comes next?',
    'Swap the elements',
    'Advance without a swap',
    'The larger value is on the left.',
    '7 > 3, so swapping gives [3, 7].',
  ],
  [
    'Intermediate',
    'Which time bound applies to binary search in the worst case?',
    'O(log n)',
    'O(n)',
    'Count how often you can halve n.',
    'Each comparison discards half the remaining interval.',
  ],
  [
    'Advanced',
    'A has edges to B (8) and C (2). C connects to B (3). What is the shortest distance from A to B?',
    '5',
    '8',
    'Compare the direct route with the route through C.',
    'A → C → B costs 2 + 3 = 5.',
  ],
  [
    'Intermediate',
    'A tree has root 8, left child 3 and right child 11. What is its postorder traversal?',
    '3, 11, 8',
    '8, 3, 11',
    'Postorder visits the root last.',
    'Visit the left subtree, the right subtree, then the root.',
  ],
  [
    'Beginner',
    'A stack receives push(4), push(9), pop(). Which value remains?',
    '4',
    '9',
    'A stack removes its most recent item.',
    'The pop removes 9, leaving 4.',
  ],
  [
    'Advanced',
    'Complete the relaxation condition: update dist[v] when …',
    'dist[u] + w < dist[v]',
    'dist[u] + w > dist[v]',
    'We want a cheaper path to v.',
    'A shorter path through u replaces the previous distance.',
  ],
]
export function Practice({ score }: { score: (ok: boolean) => void }) {
  const [i, I] = useState(0),
    [response, A] = useState(''),
    [hint, H] = useState(false),
    q = questions[i]
  function change(n: number) {
    I(n)
    A('')
    H(false)
  }
  return (
    <section className="activity narrow">
      <h1>Practice</h1>
      <p>Predict the result, then check your reasoning.</p>
      <select
        value={q[0]}
        aria-label="Difficulty"
        onChange={(e) =>
          change(questions.findIndex((q) => q[0] === e.target.value))
        }
      >
        {['Beginner', 'Intermediate', 'Advanced'].map((v) => (
          <option key={v}>{v}</option>
        ))}
      </select>
      <h2>{q[1]}</h2>
      {(i % 2 ? [q[3], q[2]] : [q[2], q[3]]).map((v) => (
        <button
          key={v}
          className="answer"
          disabled={!!response}
          onClick={() => {
            A(v)
            score(v === q[2])
          }}
        >
          {v}
        </button>
      ))}
      {response ? (
        <>
          <p>
            <strong>
              {response === q[2] ? 'Correct.' : 'Answer · ' + q[2] + '.'}
            </strong>{' '}
            {q[5]}
          </p>
          <button onClick={() => change((i + 1) % questions.length)}>
            Next question
          </button>
        </>
      ) : (
        <button onClick={() => H(true)}>Show hint</button>
      )}
      {hint && !response && <p>{q[4]}</p>}
    </section>
  )
}
export function Progress({
  stats,
  open,
}: {
  stats: Stats
  open: (s: string) => void
}) {
  return (
    <section className="activity narrow">
      <h1>Learning progress</h1>
      <p>Your activity on this device.</p>
      <dl>
        {[
          ['Algorithms explored', stats.seen.length],
          ['Completed traces', stats.completed.length],
          [
            'Practice accuracy',
            stats.attempts
              ? Math.round((100 * stats.right) / stats.attempts) +
                '% (' +
                stats.right +
                '/' +
                stats.attempts +
                ')'
              : 'No answers yet',
          ],
        ].map(([l, v]) => (
          <div key={l}>
            <dt>{l}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <h2>Progress by category</h2>
      <dl>
        {groups.map((g) => (
          <div key={g}>
            <dt>{g}</dt>
            <dd>
              {
                stats.completed.filter(
                  (n) => catalog.find((a) => a.name === n)?.group === g,
                ).length
              }{' '}
              / {catalog.filter((a) => a.group === g).length}
            </dd>
          </div>
        ))}
      </dl>
      {[
        ['Bookmarks', stats.marks],
        ['Recently explored', stats.seen.slice(-5).reverse()],
      ].map(([label, ls]) => (
        <section key={String(label)}>
          <h2>{label}</h2>
          {(ls as string[]).length ? (
            (ls as string[]).map((n) => (
              <button key={n} onClick={() => open(n)}>
                {n}
              </button>
            ))
          ) : (
            <p>No bookmarks yet.</p>
          )}
        </section>
      ))}
    </section>
  )
}
