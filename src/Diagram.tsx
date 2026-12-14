import { useEffect, useState } from 'react'
import type { Frame, Options } from './engine'
import type { Algo } from './catalog'
export const color = (f: Frame, i: number) =>
  f.active.includes(i)
    ? 'var(--' + f.kind + ')'
    : f.done.includes(i)
      ? 'var(--done)'
      : 'var(--bar)'
export function Diagram({
  f,
  alg,
  options,
  domain,
}: {
  f: Frame
  alg: Algo
  options: Options
  domain: number[]
}) {
  const [positions, setPositions] = useState<Record<number, [number, number]>>(
    {},
  )
  const [drag, setDrag] = useState<number | null>(null)
  const [compact, setCompact] = useState(
    () => window.matchMedia('(max-width:720px)').matches,
  )
  useEffect(() => {
    const query = window.matchMedia('(max-width:720px)')
    const change = () => setCompact(query.matches)
    query.addEventListener('change', change)
    return () => query.removeEventListener('change', change)
  }, [])
  const a = f.values
  if (!a.length)
    return (
      <div className="emptyPlot">
        Empty {alg.layout === 'tree' ? 'tree' : 'input'}
      </div>
    )
  if (alg.layout === 'bars') {
    const W = compact ? Math.max(350, a.length * 20) : 660,
      H = 244,
      L = compact ? 32 : 42,
      R = 12,
      T = 30,
      B = 190
    const max = Math.max(1, ...domain),
      min = Math.min(0, ...domain),
      step = Math.max(1, Math.ceil((max - min) / 4 / 5) * 5),
      lo = Math.floor(min / step) * step,
      hi = Math.ceil(max / step) * step
    const y = (v: number) => B - ((v - lo) / (hi - lo)) * (B - T),
      slot = (W - L - R) / a.length,
      bw = Math.min(52, slot * 0.68)
    const x = (i: number) => L + slot * (i + 0.5)
    const ticks = []
    for (let v = lo; v <= hi; v += step) ticks.push(v)
    return (
      <svg
        className="barPlot"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={f.message + ' Values ' + a.join(', ')}
      >
        {ticks.map((v) => (
          <g key={v}>
            <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} className="grid" />
            <text x={L - 10} y={y(v) + 4} textAnchor="end" className="axis">
              {v}
            </text>
          </g>
        ))}
        {a.map((v, i) => (
          <g
            key={i}
            opacity={
              f.interval && (i < f.interval[0] || i > f.interval[1]) ? 0.38 : 1
            }
          >
            <title>{'Index ' + i + ' · ' + v}</title>
            <rect
              x={x(i) - bw / 2}
              y={Math.min(y(v), y(0))}
              width={bw}
              height={Math.max(1, Math.abs(y(v) - y(0)))}
              rx="2"
              fill={color(f, i)}
            />
            <text
              x={x(i)}
              y={y(v) + (v < 0 ? 14 : -8)}
              textAnchor="middle"
              className="val"
              fill={f.active.includes(i) ? color(f, i) : 'var(--fg)'}
            >
              {v}
            </text>
            <text x={x(i)} y={B + 23} textAnchor="middle" className="axis">
              {i}
            </text>
          </g>
        ))}
        {f.active.length === 2 && (
          <path
            d={`M${x(f.active[0])},219 v5 H${x(f.active[1])} v-5`}
            fill="none"
            stroke={'var(--' + f.kind + ')'}
            strokeWidth="1.5"
          />
        )}
      </svg>
    )
  }
  if (alg.layout === 'board')
    return (
      <div
        className="board"
        style={{
          gridTemplateColumns: 'repeat(' + Math.sqrt(a.length) + ',1fr)',
        }}
      >
        {a.map((v, i) => (
          <span
            key={i}
            style={{
              background: f.active.includes(i)
                ? 'var(--selected)'
                : alg.name !== 'Sudoku solver' && v
                  ? 'var(--bar)'
                  : 'var(--panel)',
            }}
          >
            {alg.name === 'Sudoku solver'
              ? v || '·'
              : i === 0
                ? 'S'
                : i === a.length - 1
                  ? 'G'
                  : v
                    ? '■'
                    : '·'}
          </span>
        ))}
      </div>
    )
  if (alg.layout === 'tree' || alg.layout === 'bst' || alg.layout === 'graph') {
    const graph = alg.layout === 'graph',
      levels = Math.floor(Math.log2(a.length)) + 1
    const pts = a.map((_, i): [number, number] => {
      const level = Math.floor(Math.log2(i + 1)),
        k = i - (2 ** level - 1),
        angle = (2 * Math.PI * i) / a.length - Math.PI / 2
      return graph
        ? positions[i] || [
            310 + 210 * Math.cos(angle),
            134 + 90 * Math.sin(angle),
          ]
        : [
            ((k + 0.5) * 620) / 2 ** level,
            30 + (level * 205) / Math.max(1, levels - 1),
          ]
    })
    if (alg.layout === 'bst') {
      const depths = a.map(() => 0)
      for (const [u, v] of f.links || []) depths[v] = depths[u] + 1
      const sorted = [...a].sort((a, b) => a - b),
        high = Math.max(1, ...depths)
      a.forEach((v, i) => {
        pts[i] = [
          28 + (sorted.indexOf(v) * 560) / Math.max(1, a.length - 1),
          30 + (depths[i] * 205) / high,
        ]
      })
    }
    const directed = graph && !['Prim', 'Kruskal'].includes(alg.name)
    const edges = graph
      ? options.edges
      : alg.layout === 'bst'
        ? f.links || []
        : a.slice(1).map((_, i) => [Math.floor(i / 2), i + 1])
    return (
      <svg
        viewBox="0 0 620 270"
        role="img"
        aria-label={f.message}
        className="nodePlot"
        onPointerUp={() => setDrag(null)}
        onPointerCancel={() => setDrag(null)}
        onPointerMove={(e) => {
          if (drag === null) return
          const svg = e.currentTarget,
            pt = svg.createSVGPoint()
          pt.x = e.clientX
          pt.y = e.clientY
          const p = pt.matrixTransform(svg.getScreenCTM()!.inverse())
          setPositions((prev) => ({
            ...prev,
            [drag]: [
              Math.max(20, Math.min(600, p.x)),
              Math.max(20, Math.min(250, p.y)),
            ],
          }))
        }}
      >
        <defs>
          <marker
            id="tip"
            markerWidth="7"
            markerHeight="7"
            refX="6"
            refY="3"
            orient="auto"
          >
            <path d="M0 0 6 3 0 6" fill="var(--muted)" />
          </marker>
        </defs>
        {edges.map(([u, v, w], i) => {
          const p = pts[u],
            q = pts[v]
          if (!p || !q) return null
          const dx = q[0] - p[0],
            dy = q[1] - p[1],
            len = Math.hypot(dx, dy) || 1
          return (
            <g key={i}>
              <line
                x1={p[0]}
                y1={p[1]}
                x2={q[0] - (dx / len) * 19}
                y2={q[1] - (dy / len) * 19}
                stroke="var(--muted)"
                markerEnd={directed ? 'url(#tip)' : undefined}
              />
              {graph && (
                <text
                  className="edgeLabel"
                  x={(p[0] + q[0]) / 2 + 6}
                  y={(p[1] + q[1]) / 2 - 6}
                >
                  {w}
                </text>
              )}
            </g>
          )
        })}
        {a.map((v, i) => (
          <g
            key={i}
            className={graph ? 'draggable' : ''}
            onPointerDown={(e) => {
              if (graph) {
                e.currentTarget.setPointerCapture(e.pointerId)
                setDrag(i)
              }
            }}
          >
            <circle
              cx={pts[i][0]}
              cy={pts[i][1]}
              r="17"
              fill="var(--panel)"
              stroke={color(f, i)}
              strokeWidth="2"
            />
            <text
              x={pts[i][0]}
              y={pts[i][1] + 5}
              textAnchor="middle"
              fill="var(--fg)"
            >
              {v}
            </text>
          </g>
        ))}
      </svg>
    )
  }
  return (
    <div className="cells">
      {a.map((v, i) => (
        <div className="cellWrap" key={i}>
          <div>
            <div className="cell" style={{ borderColor: color(f, i) }}>
              {Number.isNaN(v) ? '∅' : v === Infinity ? '∞' : v}
            </div>
            <small>{i}</small>
          </div>
          {alg.layout === 'list' &&
            (i < a.length - 1 || alg.name.startsWith('Circular')) && (
              <span>
                {i === a.length - 1
                  ? '↶ 0'
                  : alg.name.startsWith('Doubly')
                    ? '⇄'
                    : '→'}
              </span>
            )}
        </div>
      ))}
    </div>
  )
}
