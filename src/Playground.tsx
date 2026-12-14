import { useState } from 'react'
import { catalog, operations } from './catalog'
import { parseValues, defaultEdges, trace } from './engine'
import { Diagram } from './Diagram'
import { download } from './Inspector'
const names = [
  'Stack',
  'Queue',
  'Deque',
  'Singly linked list',
  'Binary search tree',
  'AVL tree',
  'Min heap',
  'Max heap',
  'Linear probing',
  'Double hashing',
  'Breadth-first search',
]
export function Playground() {
  const [name, N] = useState(names[0]),
    [raw, V] = useState('12, 24, 36'),
    [target, T] = useState(48),
    [op, O] = useState('Push'),
    [error, E] = useState(''),
    [edgeText, ET] = useState('0,1,1\n1,2,1'),
    [result, R] = useState<ReturnType<typeof trace>>([]),
    [data, D] = useState([12, 24, 36])
  const alg = catalog.find((a) => a.name === name)!,
    graph = alg.layout === 'graph',
    tree = alg.layout === 'bst',
    linear = alg.group === 'Linear structures',
    opts = { name, op, target, start: 0, goal: 2, edges: defaultEdges }
  const [links, L] = useState<number[][]>([]),
    [index, I] = useState(0)
  function select(n: string) {
    N(n)
    O(operations(n)[0])
    R([])
    E('')
    V(n === 'Breadth-first search' ? '0, 1, 2' : '12, 24, 36')
  }
  function run() {
    try {
      const values = parseValues(raw),
        edges = graph
          ? edgeText
              .trim()
              .split(/\n/)
              .filter(Boolean)
              .map((l) =>
                l
                  .trim()
                  .split(/[,\s]+/)
                  .map(Number),
              )
          : []
      if (
        graph &&
        (!values.length ||
          values.some((v, i) => v !== i) ||
          edges.some(
            (row) =>
              row.length !== 3 ||
              row.some((v) => !Number.isSafeInteger(v)) ||
              row.slice(0, 2).some((v) => v < 0 || v >= values.length),
          ))
      )
        throw Error(
          'Use consecutive vertices from 0 and valid source, destination, weight triples.',
        )
      if (!Number.isSafeInteger(target) || Math.abs(target) > 999)
        throw Error('Enter an integer from −999 to 999.')
      const f = trace(alg, values, { ...opts, edges })
      D(values)
      R(f)
      I(f.length - 1)
      L(edges)
      E('')
    } catch (e) {
      E((e as Error).message)
    }
  }
  const f = result[index]
  return (
    <section className="activity narrow playground">
      <h1>Playground</h1>
      <p>
        Construct a data structure and inspect an operation on your own input.
      </p>
      <label>
        Structure
        <select value={name} onChange={(e) => select(e.target.value)}>
          {names.map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
      </label>
      <label>
        {graph ? 'Vertex indices' : 'Input values'}
        <input value={raw} onChange={(e) => V(e.target.value)} />
      </label>
      {graph && (
        <label>
          Directed edges
          <textarea value={edgeText} onChange={(e) => ET(e.target.value)} />
        </label>
      )}
      {(linear || tree) && (
        <>
          <label>
            Operation
            <select value={op} onChange={(e) => O(e.target.value)}>
              {operations(name).map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </label>
          <label>
            Value
            <input
              type="number"
              value={target}
              onChange={(e) => T(+e.target.value)}
            />
          </label>
        </>
      )}
      <button className="play" onClick={run}>
        Run operation
      </button>
      {error && <p role="alert">{error}</p>}
      {f && (
        <>
          <Diagram
            f={f}
            alg={alg}
            domain={data}
            options={{ ...opts, edges: links }}
          />
          <label>
            Step {index}
            <input
              type="range"
              aria-label="Operation timeline"
              min="0"
              max={result.length - 1}
              value={index}
              onChange={(e) => I(+e.target.value)}
            />
          </label>
          <p>{f.message}</p>
          {linear && (
            <button
              onClick={() => {
                V(f.values.join(', '))
                R([])
              }}
            >
              Use this state as input
            </button>
          )}{' '}
          <button
            onClick={() =>
              download(
                'playground.json',
                JSON.stringify(
                  {
                    structure: name,
                    input: data,
                    edges: links,
                    operation: op,
                    target,
                  },
                  null,
                  2,
                ),
                'application/json',
              )
            }
          >
            Export experiment
          </button>
        </>
      )}
    </section>
  )
}
