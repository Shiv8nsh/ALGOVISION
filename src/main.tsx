import { useEffect, useMemo, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ChartNoAxesColumnIncreasing,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  ChevronDown,
  ChevronRight,
  ArrowDownUp,
  ScanSearch,
  Layers,
  Network,
  Workflow,
  Hash,
  Repeat2,
  Grid2X2,
  Bookmark,
  Sun,
  Moon,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  Maximize2,
  Minimize2,
  SlidersHorizontal,
  Shuffle,
  Code2,
  Activity,
  ChartColumn,
  SquareTerminal,
  Columns2,
  GraduationCap,
  BookOpen,
  X,
  Keyboard,
  Check,
  History,
  Braces,
  Download,
  Upload,
} from 'lucide-react'
import { catalog, groups, operations } from './catalog'
import { defaultEdges, initial, parseValues, trace } from './engine'
import type { Options } from './engine'
import { Diagram } from './Diagram'
import { Inspector, download } from './Inspector'
import { Arena, Practice, Progress, fresh } from './Activities'
import type { Stats } from './Activities'
import { Playground } from './Playground'
import './style.css'
const icons = [
  ArrowDownUp,
  ScanSearch,
  Layers,
  Network,
  Workflow,
  Hash,
  Repeat2,
  Grid2X2,
]
const modes = ['Workspace', 'Arena', 'Practice', 'Playground', 'Progress'],
  modeIcons = [SquareTerminal, Columns2, GraduationCap, Braces, Activity]
function read<T>(key: string, base: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) || 'null') ?? base
  } catch {
    return base
  }
}
function save(key: string, v: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(v))
  } catch {}
}
function App() {
  const [name, N] = useState('Bubble sort'),
    alg = catalog.find((a) => a.name === name)!,
    [mode, M] = useState('Workspace')
  const [theme, T] = useState(() => read('av-theme', 'dark')),
    [collapsed, C] = useState(false),
    [drawer, D] = useState(false),
    [mobileCode, MC] = useState(false)
  const [filter, F] = useState(''),
    [expanded, E] = useState<string[]>(['Sorting']),
    [stats, U] = useState<Stats>(() => read('av-progress', fresh))
  const [data, V] = useState(initial),
    [draft, Q] = useState(initial.join(', ')),
    [target, A] = useState(42),
    [op, O] = useState('Traverse')
  const [edges, G] = useState(defaultEdges),
    [start, ST] = useState(0),
    [goal, GO] = useState(5)
  const [texts, TX] = useState(['TRACE', 'TRACK']),
    [profits, PR] = useState<number[]>([]),
    [offset, OF] = useState(0),
    [str1, U1] = useState(''),
    [str2, U2] = useState(''),
    [profitText, PT] = useState(''),
    [offText, OT] = useState('0')
  const stringAlgo = ['Edit distance', 'Longest common subsequence'].includes(
      name,
    ),
    sack = name === '0/1 knapsack',
    board = alg.layout === 'board',
    bst = alg.layout === 'bst' || name === 'Hash table'
  const options: Options = useMemo(
    () => ({ name, target, op, edges, start, goal, texts, profits, offset }),
    [name, target, op, edges, start, goal, texts, profits, offset],
  )
  const frames = useMemo(() => trace(alg, data, options), [alg, data, options]),
    [idx, I] = useState(1),
    index = Math.min(idx, frames.length - 1),
    f = frames[index]
  const [playing, P] = useState(false),
    [speed, S] = useState(1),
    [modal, B] = useState(''),
    [error, ERR] = useState(''),
    [param, PA] = useState('42'),
    [edgeText, ET] = useState(''),
    [nodes, NC] = useState('6'),
    [src, SC] = useState('0'),
    [dest, DC] = useState('5'),
    [action, AC] = useState('Traverse')
  const [rail, W] = useState(352),
    [tab, TB] = useState('Step details'),
    [full, FS] = useState(false)
  const search = useRef<HTMLInputElement>(null),
    dialog = useRef<HTMLDialogElement>(null),
    upload = useRef<HTMLInputElement>(null)
  const isGraph = alg.layout === 'graph',
    linear = alg.group === 'Linear structures',
    searching = alg.group === 'Searching',
    rec = alg.group === 'Recursion' && !board
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    save('av-theme', theme)
  }, [theme])
  useEffect(() => save('av-progress', stats), [stats])
  useEffect(() => {
    U((s) => ({ ...s, seen: [...s.seen.filter((n) => n !== name), name] }))
  }, [name])
  useEffect(() => {
    if (index === frames.length - 1) {
      P(false)
      U((s) =>
        s.completed.includes(name)
          ? s
          : { ...s, completed: [...s.completed, name] },
      )
    }
  }, [index, frames, name])
  useEffect(() => {
    if (!playing) return
    const id = setInterval(
      () => I((i) => Math.min(i + 1, frames.length - 1)),
      650 / speed,
    )
    return () => clearInterval(id)
  }, [playing, speed, frames])
  useEffect(() => {
    if (modal) {
      P(false)
      dialog.current?.showModal()
    } else dialog.current?.close()
  }, [modal])
  function open(n: string) {
    const a = catalog.find((x) => x.name === n)!
    N(n)
    M('Workspace')
    D(false)
    MC(false)
    P(false)
    I(0)
    TB('Step details')
    E((v) => [...new Set([...v, a.group])])
    let d = initial
    if (a.layout === 'graph') d = [0, 1, 2, 3, 4, 5]
    else if (a.group === 'Trees and heaps') d = [40, 24, 65, 12, 32, 52, 76]
    else if (a.group === 'Hashing') d = [22, 39, 56, 18, 35]
    else if (a.name === 'Coin change') d = [1, 3, 4]
    else if (a.group === 'Linear structures') d = [12, 24, 36, 48]
    else if (a.group === 'Searching' && n !== 'Linear search')
      d = [...initial].sort((a, b) => a - b)
    if (a.layout === 'board')
      d =
        n === 'Sudoku solver'
          ? '530070000600195000098000060800060003400803001700020006060000280000419005000080079'
              .split('')
              .map(Number)
          : [0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0]
    if (n === '0/1 knapsack') d = [2, 3, 4, 5]
    TX(['TRACE', 'TRACK'])
    PR(n === '0/1 knapsack' ? [3, 4, 5, 6] : [])
    OF(0)
    V(d)
    G(defaultEdges)
    ST(0)
    GO(5)
    A(
      a.group === 'Recursion'
        ? 5
        : a.name === 'Coin change'
          ? 9
          : n === '0/1 knapsack'
            ? 8
            : 42,
    )
    O(operations(n)[0])
  }
  function step(i: number) {
    P(false)
    I(Math.max(0, Math.min(i, frames.length - 1)))
  }
  function play() {
    if (index === frames.length - 1) I(0)
    P(!playing)
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        e.target instanceof HTMLElement &&
        ['INPUT', 'SELECT', 'TEXTAREA', 'BUTTON'].includes(e.target.tagName)
      )
        return
      if (modal || mode !== 'Workspace') return
      if (e.key === '/') {
        e.preventDefault()
        C(false)
        D(window.innerWidth <= 960)
        setTimeout(() => search.current?.focus(), 30)
      }
      if (e.key === ' ') {
        e.preventDefault()
        play()
      }
      if (e.key === 'ArrowRight') step(index + 1)
      if (e.key === 'ArrowLeft') step(index - 1)
      if (e.key === 'Escape') {
        FS(false)
        D(false)
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [modal, index, playing, mode, frames])
  function edit() {
    U1(texts[0])
    U2(texts[1])
    PT(profits.join(', '))
    OT(String(offset))
    Q(data.join(', '))
    PA(String(target))
    ET(edges.map((v) => v.join(', ')).join('\n'))
    NC(String(data.length))
    SC(String(start))
    DC(String(goal))
    AC(op)
    ERR('')
    B('Edit input')
  }
  function apply() {
    try {
      let d = board
        ? draft
            .trim()
            .split(/[,\s]+/)
            .map(Number)
        : parseValues(draft)
      if (board) {
        if (name === 'Sudoku solver') {
          if (
            d.length !== 81 ||
            d.some((v) => !Number.isInteger(v) || v < 0 || v > 9) ||
            d.filter((v) => v === 0).length > 55
          )
            throw Error('Use 81 digits, including at most 55 empty cells (0).')
          for (let i = 0; i < 81; i++)
            if (
              d[i] &&
              d.some(
                (v, j) =>
                  j < i &&
                  v === d[i] &&
                  (Math.floor(j / 9) === Math.floor(i / 9) ||
                    j % 9 === i % 9 ||
                    (Math.floor(j / 27) === Math.floor(i / 27) &&
                      Math.floor((j % 9) / 3) === Math.floor((i % 9) / 3))),
              )
            )
              throw Error('Two givens conflict in a row, column or box.')
        } else if (
          d.length < 4 ||
          d.length > 64 ||
          !Number.isInteger(Math.sqrt(d.length)) ||
          d.some((v) => v !== 0 && v !== 1)
        )
          throw Error('Use a square grid of 0 and 1, from 2 × 2 to 8 × 8.')
      }
      const v = Number(param)
      if (!Number.isSafeInteger(v) || Math.abs(v) > 999)
        throw Error('Enter an integer between −999 and 999.')
      if (rec && (v < 0 || v > 10)) throw Error('Use n between 0 and 10.')
      if (name === 'Coin change' && (d.some((x) => x <= 0) || v < 0 || v > 30))
        throw Error('Use positive coin values and an amount from 0 to 30.')
      if (
        searching &&
        name !== 'Linear search' &&
        d.some((x, i) => i > 0 && x < d[i - 1])
      )
        throw Error('This search needs values in ascending order.')
      if (isGraph) {
        const count = Number(nodes),
          s = Number(src),
          g = Number(dest)
        if (
          !Number.isInteger(count) ||
          count < 1 ||
          count > 16 ||
          ![s, g].every((k) => Number.isInteger(k) && k >= 0 && k < count)
        )
          throw Error(
            'Use 1–16 vertices and valid start and destination indices.',
          )
        const e = edgeText.trim()
          ? edgeText
              .trim()
              .split(/\n/)
              .map((l) =>
                l
                  .trim()
                  .split(/[,\s]+/)
                  .map(Number),
              )
          : []
        if (
          e.length > 80 ||
          e.some(
            (row) =>
              row.length !== 3 ||
              row.some((x) => !Number.isSafeInteger(x)) ||
              row.slice(0, 2).some((x) => x < 0 || x >= count) ||
              Math.abs(row[2]) > 999 ||
              (name === 'Dijkstra' && row[2] < 0),
          )
        )
          throw Error(
            'Use up to 80 edges as source, destination, weight. Dijkstra requires nonnegative weights.',
          )
        G(e)
        ST(s)
        GO(g)
        d = Array.from({ length: count }, (_, i) => i)
      }
      if (stringAlgo && (str1.length > 16 || str2.length > 16))
        throw Error('Use strings of up to 16 characters.')
      if (sack) {
        const p = parseValues(profitText)
        if (p.length !== d.length || v < 0 || v > 40 || d.some((w) => w < 1))
          throw Error('Use one value per positive weight and capacity 0–40.')
        PR(p)
      }
      if (
        name === 'Circular queue' &&
        (!Number.isInteger(+offText) ||
          +offText < 0 ||
          +offText > 8 ||
          d.length > 8)
      )
        throw Error('Use up to eight initial values and 0–8 initial dequeues.')
      OF(+offText)
      TX([str1, str2])
      V(d)
      A(v)
      O(action)
      step(0)
      B('')
    } catch (e) {
      ERR((e as Error).message)
    }
  }
  function random() {
    if (board) {
      if (name === 'Sudoku solver') {
        const shift = 1 + Math.floor(Math.random() * 8)
        V(data.map((v) => (v ? ((v - 1 + shift) % 9) + 1 : 0)))
      } else
        V(
          data.map((_, i) =>
            i === 0 || i === data.length - 1 ? 0 : Number(Math.random() < 0.25),
          ),
        )
    } else if (stringAlgo) {
      TX(
        Array.from({ length: 2 }, () =>
          Array.from(
            { length: 5 },
            () => 'ABCDE'[Math.floor(Math.random() * 5)],
          ).join(''),
        ),
      )
    } else if (rec) {
      A(1 + Math.floor(Math.random() * 9))
    } else if (isGraph) {
      G(
        data
          .slice(1)
          .map((v, i) => [
            Math.floor(Math.random() * (i + 1)),
            v,
            1 + Math.floor(Math.random() * 9),
          ]),
      )
    } else {
      const d = Array.from(
        { length: data.length || 12 },
        () => 1 + Math.floor(Math.random() * 90),
      )
      if (searching && name !== 'Linear search') d.sort((a, b) => a - b)
      V(d)
      if (searching) A(d[Math.floor(Math.random() * d.length)])
    }
    step(0)
  }
  async function focusView() {
    if (full) {
      if (document.fullscreenElement) await document.exitFullscreen()
      FS(false)
    } else {
      FS(true)
      try {
        await document.documentElement.requestFullscreen()
      } catch {}
    }
  }
  useEffect(() => {
    const sync = () => FS(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [])
  function switchMode(m: string) {
    M(m)
    P(false)
    D(false)
    FS(false)
  }
  const bookmark = stats.marks.includes(name)
  return (
    <div
      className={
        'app ' +
        (collapsed ? 'collapsed ' : '') +
        (full ? 'full ' : '') +
        (drawer ? 'drawer ' : '') +
        (mobileCode ? 'showCode' : '')
      }
      style={{ '--rail': rail + 'px' } as React.CSSProperties}
    >
      <header>
        <button className="brand" onClick={() => switchMode('Workspace')}>
          <span className="logo">
            <ChartNoAxesColumnIncreasing />
          </span>
          AlgoVision
        </button>
        <nav className="modes">
          {modes.map((m, i) => {
            const Icon = modeIcons[i]
            return (
              <button
                className={mode === m ? 'on' : ''}
                onClick={() => switchMode(m)}
                key={m}
              >
                <Icon />
                {m}
              </button>
            )
          })}
        </nav>
        <div className="headActions flex items-center">
          <button
            className="icon"
            title="Keyboard shortcuts"
            onClick={() => B('Keyboard shortcuts')}
          >
            <Keyboard />
          </button>
          <button
            className="icon"
            title={
              'Switch to ' + (theme === 'dark' ? 'light' : 'dark') + ' theme'
            }
            onClick={() => T(theme === 'dark' ? 'light' : 'dark')}
          >
            {theme === 'dark' ? <Sun /> : <Moon />}
          </button>
        </div>
      </header>
      {drawer && (
        <button
          className="scrim"
          aria-label="Close navigation"
          onClick={() => D(false)}
        />
      )}
      <aside className="sidebar">
        <div className="sideHead">
          <strong>Algorithm library</strong>
          <button
            className="icon"
            title="Collapse sidebar"
            onClick={() => {
              C(true)
              D(false)
            }}
          >
            <PanelLeftClose />
          </button>
        </div>
        <div className="search">
          <Search />
          <input
            ref={search}
            value={filter}
            placeholder="Find algorithm…"
            aria-label="Find algorithm"
            onChange={(e) => F(e.target.value)}
          />
          <kbd>/</kbd>
        </div>
        <div className="groupList">
          {groups.map((g, j) => {
            const items = catalog.filter(
              (a) =>
                a.group === g &&
                (a.name + ' ' + g).toLowerCase().includes(filter.toLowerCase()),
            )
            if (!items.length) return null
            const Icon = icons[j],
              exp = expanded.includes(g) || !!filter
            return (
              <div className="group" key={g}>
                <button
                  aria-expanded={exp}
                  className="groupBtn"
                  onClick={() =>
                    E(
                      expanded.includes(g)
                        ? expanded.filter((x) => x !== g)
                        : [...expanded, g],
                    )
                  }
                >
                  <Icon />
                  {g}
                  {exp ? <ChevronDown /> : <ChevronRight />}
                </button>
                {exp && (
                  <div className="items">
                    {items.map((a) => (
                      <button
                        className={a.name === name ? 'active' : ''}
                        aria-current={a.name === name ? 'page' : undefined}
                        onClick={() => open(a.name)}
                        key={a.name}
                      >
                        {a.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
          {!catalog.some((a) =>
            (a.name + ' ' + a.group)
              .toLowerCase()
              .includes(filter.toLowerCase()),
          ) && <p>No matching algorithms.</p>}
        </div>
        <button className="sideFoot" onClick={() => switchMode('Progress')}>
          <Bookmark />
          Bookmarks <span>{stats.marks.length}</span>
        </button>
      </aside>
      <main className={mode === 'Workspace' ? 'workspace' : 'other'}>
        <div className="crumb">
          <button
            className="expand icon"
            title="Open algorithm library"
            onClick={() => {
              C(false)
              D(window.innerWidth <= 960)
            }}
          >
            <PanelLeftOpen />
          </button>
          <span>{mode}</span>
          {mode === 'Workspace' && (
            <>
              <ChevronRight />
              <span>{alg.group}</span>
              <ChevronRight />
              <b>{name}</b>
            </>
          )}
        </div>
        {mode === 'Workspace' ? (
          <div className="workBody">
            <div className="titleLine">
              <h1>{name}</h1>
              <button
                className={'icon ' + (bookmark ? 'marked' : '')}
                title={bookmark ? 'Remove bookmark' : 'Bookmark algorithm'}
                onClick={() =>
                  U((s) => ({
                    ...s,
                    marks: bookmark
                      ? s.marks.filter((n) => n !== name)
                      : [...s.marks, name],
                  }))
                }
              >
                <Bookmark fill={bookmark ? 'currentColor' : 'none'} />
              </button>
            </div>
            <p className="intro">{alg.description}</p>
            <div className="mobileTabs">
              <button onClick={() => MC(false)}>Visualization</button>
              <button onClick={() => MC(true)}>Code & analysis</button>
            </div>
            <div className="visualBox">
              <div className="vizHead">
                <h2>
                  <ChartColumn />
                  Visualization
                </h2>
                <div className="tools">
                  <button title="Generate random input" onClick={random}>
                    <Shuffle />
                    <span>Randomize</span>
                  </button>
                  <button onClick={edit}>
                    <SlidersHorizontal />
                    Edit input
                  </button>
                  <button
                    className="icon"
                    title="Toggle focused visualization"
                    onClick={focusView}
                  >
                    {full ? <Minimize2 /> : <Maximize2 />}
                  </button>
                </div>
              </div>
              <div className="plotTitle">
                <span>
                  {alg.layout === 'bars'
                    ? 'Array'
                    : isGraph
                      ? ['Prim', 'Kruskal'].includes(name)
                        ? 'Undirected graph'
                        : 'Directed graph'
                      : alg.layout === 'tree'
                        ? 'Binary tree'
                        : 'Values'}
                </span>
                <code>
                  {stringAlgo
                    ? texts.join(' / ')
                    : isGraph
                      ? data.length + ' vertices'
                      : rec
                        ? 'n = ' + target
                        : 'n = ' + data.length}
                  {searching ? ' · target ' + target : ''}
                </code>
              </div>
              <Diagram
                key={name}
                f={f}
                alg={alg}
                options={options}
                domain={data}
              />
              <div className="legend">
                {[
                  ['neutral', 'Unprocessed'],
                  ['compare', 'Comparing'],
                  ['swap', 'Swapping'],
                  ['selected', 'Selected'],
                  ['done', 'Completed'],
                ]
                  .filter(
                    ([k]) =>
                      alg.group === 'Sorting' ||
                      !['swap', 'compare'].includes(k) ||
                      (searching && k === 'compare'),
                  )
                  .map(([k, l]) => (
                    <span key={k}>
                      <i
                        style={{
                          background:
                            'var(--' + (k === 'neutral' ? 'bar' : k) + ')',
                        }}
                      />
                      {l}
                    </span>
                  ))}
              </div>
              <div className="playback">
                <div className="timeline">
                  <span>
                    Step <b>{index}</b> / {frames.length - 1}
                  </span>
                  <input
                    type="range"
                    aria-label="Execution timeline"
                    min="0"
                    max={frames.length - 1}
                    value={index}
                    onChange={(e) => step(+e.target.value)}
                    style={
                      {
                        '--pct': (100 * index) / (frames.length - 1) + '%',
                      } as React.CSSProperties
                    }
                  />
                </div>
                <div className="transport">
                  <button className="play" onClick={play}>
                    {playing ? <Pause /> : <Play fill="currentColor" />}
                    {playing ? 'Pause' : 'Play'}
                  </button>
                  <button
                    className="icon"
                    disabled={!index}
                    title="Previous step"
                    onClick={() => step(index - 1)}
                  >
                    <SkipBack />
                  </button>
                  <button
                    className="icon"
                    disabled={index === frames.length - 1}
                    title="Next step"
                    onClick={() => step(index + 1)}
                  >
                    <SkipForward />
                  </button>
                  <i />
                  <button
                    className="icon"
                    title="Reset execution"
                    onClick={() => step(0)}
                  >
                    <RotateCcw />
                  </button>
                  <label>
                    Speed{' '}
                    <select
                      aria-label="Playback speed"
                      value={speed}
                      onChange={(e) => S(+e.target.value)}
                    >
                      {[0.25, 0.5, 1, 1.5, 2, 4].map((v) => (
                        <option key={v} value={v}>
                          {v}×
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </div>
            </div>
            <section className="traceSection">
              <div className="traceTabs">
                {['Step details', 'Execution log'].map((n, i) => (
                  <button
                    className={tab === n ? 'on' : ''}
                    key={n}
                    onClick={() => TB(n)}
                  >
                    {i ? <History /> : <Braces />}
                    {n}
                  </button>
                ))}
              </div>
              {tab === 'Step details' ? (
                <div className="stepDetail">
                  <span className="stepNumber">
                    {String(index).padStart(2, '0')}
                  </span>
                  <div>
                    <strong>{f.title}</strong>
                    <p>{f.message}</p>
                  </div>
                </div>
              ) : (
                <div className="log">
                  {frames
                    .slice(Math.max(0, index - 19), index + 1)
                    .map((v, i, ar) => (
                      <button
                        onClick={() => step(index - ar.length + 1 + i)}
                        key={i}
                      >
                        <code>{index - ar.length + 1 + i}</code>
                        {v.message}
                      </button>
                    ))}
                </div>
              )}
            </section>
            <section className="metrics">
              <h2>
                <Activity />
                Execution metrics
              </h2>
              <div>
                {(alg.group === 'Sorting'
                  ? [
                      ['Comparisons', f.comparisons],
                      ['Swaps', f.swaps],
                      ['Array writes', f.writes],
                    ]
                  : [
                      ['Trace steps', index],
                      ['Elements', f.values.length],
                      ['Total steps', frames.length - 1],
                    ]
                ).map(([l, v]) => (
                  <div key={l}>
                    <small>{l}</small>
                    <b>{v}</b>
                  </div>
                ))}
              </div>
            </section>
          </div>
        ) : mode === 'Arena' ? (
          <Arena />
        ) : mode === 'Practice' ? (
          <Practice
            score={(ok) =>
              U((s) => ({
                ...s,
                attempts: s.attempts + 1,
                right: s.right + Number(ok),
              }))
            }
          />
        ) : mode === 'Playground' ? (
          <Playground />
        ) : (
          <Progress stats={stats} open={open} />
        )}
      </main>
      {mode === 'Workspace' && (
        <aside className="inspector">
          <div
            className="resize"
            role="separator"
            aria-label="Inspector width"
            aria-orientation="vertical"
            tabIndex={0}
            onKeyDown={(e) => {
              if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
                e.preventDefault()
                e.stopPropagation()
                W(
                  Math.max(
                    260,
                    Math.min(520, rail + (e.key === 'ArrowLeft' ? 16 : -16)),
                  ),
                )
              }
            }}
            onPointerDown={(e) =>
              e.currentTarget.setPointerCapture(e.pointerId)
            }
            onPointerMove={(e) => {
              if (e.currentTarget.hasPointerCapture(e.pointerId))
                W(Math.min(520, Math.max(260, window.innerWidth - e.clientX)))
            }}
          />
          <button className="mobileBack" onClick={() => MC(false)}>
            <X />
            Close inspector
          </button>
          <Inspector alg={alg} f={f} />
        </aside>
      )}
      <footer>
        <span>
          <SquareTerminal />
          AlgoVision
        </span>
        <span>{mode === 'Workspace' ? alg.group + ' / ' + name : mode}</span>
        <button onClick={() => B('Keyboard shortcuts')}>
          <Keyboard />
          Shortcuts
        </button>
      </footer>
      <dialog
        ref={dialog}
        onCancel={() => B('')}
        onClick={(e) => {
          if (e.target === dialog.current) B('')
        }}
      >
        <div className="dialogHead">
          <h2>{modal}</h2>
          <button className="icon" title="Close dialog" onClick={() => B('')}>
            <X />
          </button>
        </div>
        {modal === 'Keyboard shortcuts' ? (
          <dl>
            {[
              ['Play / pause', 'Space'],
              ['Previous / next step', '← / →'],
              ['Find algorithm', '/'],
              ['Leave focus mode', 'Esc'],
            ].map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>
                  <kbd>{v}</kbd>
                </dd>
              </div>
            ))}
          </dl>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              apply()
            }}
          >
            {isGraph ? (
              <>
                <label>
                  Vertex count
                  <input value={nodes} onChange={(e) => NC(e.target.value)} />
                </label>
                <label>
                  Directed edges · from, to, weight
                  <textarea
                    rows={6}
                    value={edgeText}
                    onChange={(e) => ET(e.target.value)}
                  />
                </label>
                <label>
                  Start vertex
                  <input value={src} onChange={(e) => SC(e.target.value)} />
                </label>
                <label>
                  Destination vertex
                  <input value={dest} onChange={(e) => DC(e.target.value)} />
                </label>
              </>
            ) : (
              !rec &&
              !stringAlgo && (
                <label>
                  {board
                    ? 'Board cells in row order'
                    : sack
                      ? 'Item weights'
                      : name === 'Coin change'
                        ? 'Coin values'
                        : 'Values in order'}
                  <textarea
                    value={draft}
                    onChange={(e) => Q(e.target.value)}
                    rows={3}
                  />
                  <small>
                    {board
                      ? 'Separate cells with commas. Use 0 for an empty cell.'
                      : 'Up to 24 integers, separated by commas or spaces.'}
                  </small>
                </label>
              )
            )}
            {stringAlgo && (
              <>
                <label>
                  First string
                  <input value={str1} onChange={(e) => U1(e.target.value)} />
                </label>
                <label>
                  Second string
                  <input value={str2} onChange={(e) => U2(e.target.value)} />
                </label>
              </>
            )}
            {sack && (
              <label>
                Item values
                <input
                  value={profitText}
                  onChange={(e) => PT(e.target.value)}
                />
              </label>
            )}
            {name === 'Circular queue' && (
              <label>
                Initial dequeues
                <input
                  type="number"
                  value={offText}
                  onChange={(e) => OT(e.target.value)}
                />
              </label>
            )}
            {(linear || bst) && (
              <label>
                Operation
                <select value={action} onChange={(e) => AC(e.target.value)}>
                  {operations(name).map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              </label>
            )}
            {(searching ||
              rec ||
              name === 'Coin change' ||
              linear ||
              sack ||
              bst) && (
              <label>
                {rec
                  ? 'Argument n'
                  : sack
                    ? 'Capacity'
                    : linear || bst
                      ? 'Operation value'
                      : 'Target'}
                <input
                  type="number"
                  value={param}
                  onChange={(e) => PA(e.target.value)}
                />
              </label>
            )}
            {error && <p role="alert">{error}</p>}
            <div className="dialogActions">
              {!isGraph && !rec && !board && !stringAlgo && (
                <>
                  <button
                    type="button"
                    title="Export array as JSON"
                    onClick={() => {
                      try {
                        download(
                          'array.json',
                          JSON.stringify(parseValues(draft)),
                          'application/json',
                        )
                      } catch (e) {
                        ERR((e as Error).message)
                      }
                    }}
                  >
                    <Download />
                  </button>
                  <button
                    type="button"
                    title="Import array from JSON"
                    onClick={() => upload.current?.click()}
                  >
                    <Upload />
                  </button>
                  <input
                    hidden
                    type="file"
                    accept=".json"
                    ref={upload}
                    onChange={async (e) => {
                      try {
                        const file = e.target.files?.[0]
                        if (!file) return
                        if (file.size > 3000) throw Error()
                        const a = JSON.parse(await file.text())
                        if (!Array.isArray(a) || !a.every(Number.isSafeInteger))
                          throw Error()
                        Q(parseValues(a.join(',')).join(', '))
                        ERR('')
                      } catch {
                        ERR('Use a JSON array of up to 24 integers.')
                      }
                      e.target.value = ''
                    }}
                  />
                </>
              )}
              <button type="submit" className="play">
                <Check />
                Apply input
              </button>
            </div>
          </form>
        )}
      </dialog>
    </div>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
