import { useState } from 'react'
const curves = [
  { label: 'n', value: (n: number) => n },
  { label: 'n log₂ n', value: (n: number) => n * Math.log2(n) },
  { label: 'n²', value: (n: number) => n * n },
]
export function Growth() {
  const [n, N] = useState(12),
    [selection, S] = useState(2),
    curve = curves[selection],
    ceil = curve.value(32)
  const point = (i: number) => [16 + 7 * i, 80 - (72 * curve.value(i)) / ceil]
  return (
    <details className="growth">
      <summary>Explore Big-O growth</summary>
      <label>
        Growth function{' '}
        <select value={selection} onChange={(e) => S(+e.target.value)}>
          {curves.map((c, i) => (
            <option key={i} value={i}>
              {c.label}
            </option>
          ))}
        </select>
      </label>
      <svg
        viewBox="0 0 254 94"
        role="img"
        aria-label={'Theoretical ' + curve.label + ' growth'}
      >
        <path d="M16 5V80H242" fill="none" stroke="var(--border)" />
        <polyline
          fill="none"
          stroke="var(--accent)"
          strokeWidth="2"
          points={Array.from({ length: 32 }, (_, k) =>
            point(k + 1).join(','),
          ).join(' ')}
        />
        <circle cx={point(n)[0]} cy={point(n)[1]} r="4" fill="var(--fg)" />
      </svg>
      <label>
        n = {n}
        <input
          type="range"
          min="1"
          max="32"
          value={n}
          aria-label="Theoretical input size"
          onChange={(e) => N(+e.target.value)}
        />
      </label>
      <small>
        f(n) = {Number(curve.value(n).toFixed(2))} · theoretical growth
      </small>
    </details>
  )
}
