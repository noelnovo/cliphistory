/* Five seconds of a clipboard, as on a logic analyser: a program that polls against one that listens.
   It is a simulation, and the delays of the poller are its own arithmetic. The 5 ms is measured on cliphistory. */
import { useEffect, useRef, useState, type ReactNode } from "react"

const LENGTH = 5000, EVERY = 500
// The second and third copies fall between two checks, so the poller sees only the third.
const COPIES = [680, 1590, 1840, 3420]
const POLLS = Array.from({ length: LENGTH / EVERY }, (_, i) => (i + 1) * EVERY)
const left = (ms: number) => ({ left: `${(ms / LENGTH) * 100}%` })
const count = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`

function Lane({ name, tone, stats, children }: { name: string; tone: string; stats: string; children: ReactNode }) {
  return <div><div className="mb-1 flex flex-wrap justify-between gap-x-4"><h3 className={`bg-night font-normal ${tone}`}>{name}</h3><p className="font-mono text-sm bg-night text-mist tabular-nums">{stats}</p></div>
    <div className="relative h-16" aria-hidden="true"><i className="absolute inset-x-0 bottom-0 h-0.5 bg-line" />{children}</div></div>
}

export default function Listener() {
  const [now, setNow] = useState(LENGTH), [copies, setCopies] = useState(COPIES)
  const box = useRef<HTMLDivElement>(null), head = useRef<HTMLDivElement>(null), start = useRef(0), timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const at = (ms: number) => timers.current.push(setTimeout(() => setNow((n) => Math.max(n, ms)), ms - (performance.now() - start.current)))

  function run(list: number[]) {
    timers.current.forEach(clearTimeout); timers.current = []; start.current = performance.now()
    setCopies(list); setNow(0); [...list, ...POLLS].forEach(at)
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) head.current?.animate({ translate: ["0", "100%"], opacity: [1, 1] }, LENGTH)
  }
  function copy() {
    const ms = performance.now() - start.current
    if (now >= LENGTH || !start.current) return run([Math.round(60 + Math.random() * 380)])
    setCopies((c) => [...c, ms].sort((a, b) => a - b)); setNow((n) => Math.max(n, ms))
  }
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const see = new IntersectionObserver(([e]) => { if (e.isIntersecting) { see.disconnect(); if (!start.current) run(COPIES) } }, { threshold: 0.6 })
    see.observe(box.current!); return () => { see.disconnect(); timers.current.forEach(clearTimeout) }
  }, [])

  const made = copies.filter((c) => c <= now), polls = POLLS.filter((p) => p <= now)
  const caught = (p: number) => made.filter((c) => c > p - EVERY && c <= p)
  const seen = polls.filter((p) => caught(p).length)
  const lost = seen.flatMap((p) => caught(p).slice(0, -1))
  return <div ref={box}>
    <div className="mb-6 flex flex-wrap items-center gap-x-5 gap-y-3"><button type="button" className="btn" onClick={copy}><kbd className="key">Ctrl</kbd><kbd className="key">C</kbd> Copy now</button>
      <p className="text-mist">{count(made.length, "copy").replace("copys", "copies")} in five seconds. Press it twice, fast.</p></div>
    <div className="relative isolate grid gap-6">
      <div className="absolute inset-x-0 top-14 bottom-0 -z-10 sm:top-7" aria-hidden="true">{made.map((c) => <i key={c} style={left(c)} className="absolute inset-y-0 border-l border-dashed border-mist/60" />)}</div>
      <Lane name="A program that polls every 500 ms" tone="text-white" stats={`${count(polls.length, "wakeup")}, ${seen.length} saved${lost.length ? `, ${lost.length} lost` : ""}`}>
        {polls.map((p) => { const late = caught(p).at(-1); return <span key={p} style={left(p)} className={`absolute bottom-0 -ml-0.5 w-1 ${late ? "h-9 bg-white" : "h-5 bg-[#6f8993]"}`}>{late && <b className="absolute right-0 bottom-full bg-night px-0.5 font-mono text-xs font-normal whitespace-nowrap text-white">+{Math.round(p - late)}<span className="max-sm:hidden"> ms</span></b>}</span> })}
        {lost.map((c) => <span key={c} style={left(c)} className="absolute bottom-3 -translate-x-1/2 bg-[#f2d06b] px-1 font-mono text-xs text-ink">lost</span>)}
      </Lane>
      <Lane name="cliphistory" tone="text-focus" stats={`${count(made.length, "wakeup")}, ${made.length} saved`}>
        {made.map((c, i) => <span key={c} style={left(c)} className="absolute bottom-0 -ml-0.5 h-9 w-1 bg-focus">{(made[i + 1] ?? LENGTH * 2) - c > 240 && <b className="absolute bottom-full left-0 bg-night font-mono text-xs font-normal whitespace-nowrap text-focus">+5<span className="max-sm:hidden"> ms</span></b>}</span>)}
      </Lane>
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div ref={head} className="absolute inset-0 top-7 border-l-2 border-row opacity-0" /></div>
    </div>
    <div className="mt-1 flex justify-between font-mono text-xs text-mist" aria-hidden="true">{[0, 1, 2, 3, 4, 5].map((s) => <span key={s}>{s} s</span>)}</div>
  </div>
}
