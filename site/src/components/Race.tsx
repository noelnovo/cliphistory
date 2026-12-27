/* Win+V next to cliphistory, with what each one loads. The Windows panel is a drawing of the real one.
   Every step takes the same time here, because nobody timed the parts on Windows. */
import { useEffect, useRef, useState } from "react"

const STEP = 1100, LAST = 4
const TEXTS = ["panicked at src/pool.rs:88: called `Option::unwrap()` on a `None` value", "kubectl -n prod rollout undo deploy/api", "ssh -N -L 5432:db.internal:5432 bastion.example.com"]
type Layer = [name: string, does: string, look: string]
const WIN: Layer[] = [["TextInputHost.exe", "clipboard, emoji and touch keyboard", "bg-white text-ink"], ["XAML", "the Windows interface framework", "bg-white text-ink"], ["edgehtml.dll", "the web engine of the old Edge", "bg-[#8f2f2a] text-white"]]
const OURS: Layer[] = [["the picker", "one Rust program of 9 MB", "bg-focus text-ink"], ["OpenGL", "draws the list", "bg-focus text-ink"]]

const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
const TABS = ["M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0", "M9 10h.01M15 10h.01M8 14.5c2 2.5 6 2.5 8 0M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0", "M4 6h16v12H4zM9 10H7v4h2v-2M12 10v4M15 14v-4h2.5M15 12h2", "M7 9h.01M7 15h.01M12 15h4M17 7c2 3 2 7 0 10", "M6 19h4v-2c-6-3-5-11 2-11s8 8 2 11v2h4", "M9 5H6v15h12V5h-3M9 3.5h6v3H9z"]
const PIN = "M9 4h6l-1 6 3 3H7l3-3zM12 13v7"

const Card = ({ children }: { children: React.ReactNode }) => <div className="relative rounded-md border border-[#e3e3e3] bg-white py-2.5 pr-10 pl-3 text-[.8rem] leading-snug shadow-[0_1px_1px_#0001]">{children}
  <span className="absolute top-0.5 right-2 text-[#555]"><Icon d="M6 12h.01M12 12h.01M18 12h.01" /></span><span className="absolute right-2 bottom-1.5 text-[#555]"><Icon d={PIN} /></span></div>

function WinPanel() {
  return <div className="flex h-full w-full flex-col rounded-lg border border-[#c9ced6] bg-[#f3f4f7] text-[#1b1b1b] shadow-[0_18px_40px_#0b2a5455]">
    <div className="mx-auto mt-1.5 h-1 w-8 rounded bg-[#b8bcc4]" />
    <div className="flex justify-between px-4 pt-1.5 text-[#444]">{TABS.map((d, i) => <span key={d} className={`border-b-2 px-1 pb-1.5 ${i === 5 ? "border-[#0067c0] text-[#0067c0]" : "border-transparent"}`}><Icon d={d} /></span>)}</div>
    <div className="flex items-center justify-between px-3.5 py-2 text-[.8rem]"><b>Clipboard</b><span className="rounded border border-[#d5d5d5] bg-white px-2.5 py-0.5">Clear all</span></div>
    <div className="grid min-h-0 flex-1 content-start gap-1.5 overflow-hidden px-2.5 pb-2.5"><Card>{TEXTS[0]}</Card><Card><img src="/spike.png" width={900} height={480} alt="" className="h-16 w-auto" /></Card><Card>{TEXTS[1]}</Card><Card>{TEXTS[2]}</Card></div></div>
}
function OurPanel() {
  const row = (i: number, on: boolean, what: React.ReactNode) => <div className={`flex items-center gap-2.5 px-2 py-1.5 ${on ? "bg-row" : ""}`}><span className={`font-mono text-[.72rem] ${on ? "" : "text-[#a9b8d0]"}`}>[{String(i).padStart(3, "0")}]</span>{what}</div>
  return <div className="flex max-h-full flex-col border-2 border-[#ffaa46] [image-rendering:auto] bg-[#1b1b1b] p-2 text-[.8rem] leading-snug text-white shadow-[0_18px_40px_#000a]"><div className="mb-1 bg-[#0a0a0a] px-2 py-1 text-[#9a9a9a]">filter…</div>
    {row(1, true, TEXTS[0])}{row(2, false, <><img src="/spike.png" width={900} height={480} alt="" className="h-12 w-auto" />[image] 900x480</>)}{row(3, false, TEXTS[1])}{row(4, false, TEXTS[2])}</div>
}

function Side({ n, keys, layers, look, bar, children }: { n: number; keys: string[]; layers: Layer[]; look: string; bar: React.ReactNode; children: React.ReactNode }) {
  const done = n > layers.length
  return <div className="grid min-w-0 content-start gap-2">
    <div className={`relative flex h-[27rem] flex-col justify-end overflow-hidden ${look}`}>
      <div className={`absolute top-4 left-4 flex gap-1.5 transition-transform duration-150 ${n === 0 ? "translate-y-0.5" : ""}`}>{keys.map((k) => <kbd key={k} className="rounded-md border border-b-4 border-[#0004] bg-white px-2.5 py-0.5 text-sm text-ink">{k}</kbd>)}</div>
      <div className="mx-auto flex h-[20.5rem] flex-col justify-end w-[min(21rem,calc(100%-1.5rem))]" style={{ opacity: done ? 1 : 0, transform: done ? "none" : "translateY(14px)", transition: done ? "opacity .12s, transform .16s cubic-bezier(.2,.8,.2,1)" : "none" }}>{children}</div>{bar}</div>
    <ol className="grid gap-1.5">{layers.map(([name, does, color], i) => <li key={name} className={`flex min-h-12 flex-wrap items-center justify-between gap-x-4 px-3 py-1.5 ${color}`} style={{ opacity: n > i ? 1 : 0.22, transition: "opacity .2s" }}><b className="font-mono font-normal">{name}</b><span className="text-sm">{does}</span></li>)}</ol></div>
}

export default function Race() {
  const [n, setN] = useState(LAST), box = useRef<HTMLDivElement>(null)
  useEffect(() => { if (n < LAST) { const t = setTimeout(() => setN(n + 1), n ? STEP : 500); return () => clearTimeout(t) } }, [n])
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const see = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setN(0); see.disconnect() } }, { threshold: 0.45 })
    see.observe(box.current!); return () => see.disconnect()
  }, [])
  return <div ref={box}><div className="grid gap-4 md:grid-cols-2">
    <Side n={n} keys={["Win", "V"]} layers={WIN} look="bg-[linear-gradient(160deg,#cfe3f7,#8db9e8_55%,#4a86cf)] font-[Segoe_UI,var(--font-sans)]" bar={<div className="mt-3 flex h-9 items-center justify-center gap-3 bg-[#eef3f9e6]" aria-hidden="true"><span className="grid h-4 w-4 grid-cols-2 gap-px">{[0, 1, 2, 3].map((i) => <i key={i} className="bg-[#0067c0]" />)}</span><i className="h-4 w-4 rounded-full border-2 border-[#555]" /><i className="h-4 w-4 rounded-sm bg-[#e8b43c]" /></div>}><WinPanel /></Side>
    <Side n={n} keys={["Super", "V"]} layers={OURS} look="bg-[url(/sunrise.png)] bg-[position:50%_0] bg-[length:auto_100%] [image-rendering:pixelated]" bar={<div className="mt-3 flex h-9 items-center justify-between bg-night px-3 font-mono text-xs text-mist" aria-hidden="true"><span className="bg-row px-2 text-white">1</span><span>Sway</span></div>}><OurPanel /></Side></div>
    <button type="button" className="btn mt-4" onClick={() => setN(0)} disabled={n < LAST}>Press both shortcuts again</button></div>
}
