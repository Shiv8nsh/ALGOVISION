import { useEffect, useRef, useState } from 'react'
import { Code2, Copy, Download, Scale, BookOpen, Check } from 'lucide-react'
import { Lesson } from './Lesson'
import { Growth } from './Growth'
import { bubbleCode, highlightLine } from './BubbleCode'
import type { Algo } from './catalog'
import type { Frame } from './engine'
export function download(name: string, text: string, type = 'text/plain') {
  const url = URL.createObjectURL(new Blob([text], { type })),
    a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 500)
}
function tokens(line: string) {
  return line
    .split(
      /(\b(?:def|for|in|if|return|break|True|False|let|const|while|function|else|number|void|boolean|int|static|true|false|new|of|procedure|from|to)\b|\b\d+\b|\b\w+(?=\())/g,
    )
    .map((s, i) => (
      <span
        className={
          i % 2
            ? /^\d+$/.test(s)
              ? 'number'
              : line.includes(s + '(')
                ? 'fn'
                : 'kw'
            : ''
        }
        key={i}
      >
        {s}
      </span>
    ))
}
export function Inspector({ alg, f }: { alg: Algo; f: Frame }) {
  const bubble = alg.name === 'Bubble sort',
    [lang, setLang] = useState('Python'),
    [sourceLang, setSourceLang] = useState('TypeScript'),
    [copied, setCopied] = useState(false)
  const language = bubble ? lang : sourceLang,
    code = bubble
      ? bubbleCode[lang]
      : sourceLang === 'JavaScript'
        ? alg.javascript
        : alg.code,
    lines = code.split('\n')
  const active = bubble
    ? highlightLine(f.kind, f.title, lang, lines.length)
    : f.line
  const edu = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = edu.current
    if (!el || !window.IntersectionObserver) return
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        el.classList.add('entered')
        observer.disconnect()
      }
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  const codeBox = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = codeBox.current,
      ln = el?.children[active] as HTMLElement
    if (el && ln) {
      const y = ln.offsetTop - el.offsetTop
      if (y < el.scrollTop || y + 26 > el.scrollTop + el.clientHeight)
        el.scrollTop = Math.max(0, y - el.clientHeight / 2)
    }
  }, [active])
  return (
    <>
      <section className="insSection">
        <div className="sectionHead">
          <h2>
            <Code2 />
            Source code
          </h2>
          <select
            aria-label="Code language"
            value={language}
            onChange={(e) => (bubble ? setLang : setSourceLang)(e.target.value)}
          >
            {(bubble
              ? Object.keys(bubbleCode)
              : ['TypeScript', 'JavaScript']
            ).map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </div>
        <div className="codeBox" ref={codeBox}>
          {lines.map((l, i) => (
            <div
              key={i}
              className={'codeLine ' + (i === active ? 'current' : '')}
            >
              <span>{i + 1}</span>
              <code>{tokens(l)}</code>
            </div>
          ))}
        </div>
        <div className="codeActions">
          <button
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(code)
                setCopied(true)
                setTimeout(() => setCopied(false), 1300)
              } catch {
                download('algorithm.txt', code)
              }
            }}
          >
            {copied ? <Check /> : <Copy />}
            {copied ? 'Copied' : 'Copy'}
          </button>
          <button
            onClick={() =>
              download(
                alg.name.toLowerCase().replaceAll(' ', '-') +
                  '.' +
                  ({
                    Python: 'py',
                    JavaScript: 'js',
                    Java: 'java',
                    'C++': 'cpp',
                    TypeScript: 'ts',
                    Pseudocode: 'txt',
                  }[language] || 'txt'),
                code,
              )
            }
          >
            <Download />
            Download
          </button>
        </div>
      </section>
      <section className="insSection">
        <h2>
          <Scale />
          Complexity
        </h2>
        <dl>
          {[
            ['Best case', alg.best],
            [
              'Average case',
              bubble
                ? 'O(n²)'
                : alg.name === 'Quick sort'
                  ? 'O(n log n)'
                  : null,
            ],
            ['Worst case', alg.time],
            ['Auxiliary space', alg.space],
          ]
            .filter(([, v]) => v)
            .map(([l, v]) => (
              <div key={l}>
                <dt>{l}</dt>
                <dd>{v}</dd>
              </div>
            ))}
        </dl>
        <Growth />
      </section>
      <section ref={edu} className="insSection education">
        <h2>
          <BookOpen />
          How it works
        </h2>
        {bubble ? (
          <>
            <p>
              Each pass moves the largest remaining value to the end of the
              unsorted region.
            </p>
            <p>
              If a full pass makes no swaps, the array is already sorted and
              execution stops.
            </p>
            <div className="properties">
              <span>Stable</span>
              <b>Yes</b>
              <span>In-place</span>
              <b>Yes</b>
            </div>
          </>
        ) : (
          <p>
            {alg.description} Step through the trace to inspect each change in
            the data.
          </p>
        )}
        <Lesson alg={alg} />
      </section>
    </>
  )
}
