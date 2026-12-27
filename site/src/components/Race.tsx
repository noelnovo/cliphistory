/* The same copy and the same shortcut on Windows 11 and on Linux. It is a simulation: Windows was not timed. */
import { useEffect, useRef, useState } from "react"

const TEXTS = ["ssh -N -L 5432:db.internal:5432 bastion.example.com", "kubectl -n prod rollout undo deploy/api", "panicked at src/pool.rs:88: called `Option::unwrap()` on a `None` value"]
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
  return <div className="flex max-h-full flex-col border-2 border-focus [image-rendering:auto] bg-[#1b1b1b] p-2 text-[.8rem] leading-snug text-white shadow-[0_18px_40px_#000a]"><div className="mb-1 bg-[#0a0a0a] px-2 py-1 text-[#9a9a9a]">filter…</div>
    {row(1, true, TEXTS[0])}{row(2, false, <><img src="/spike.png" width={900} height={480} alt="" className="h-12 w-auto" />[image] 900x480</>)}{row(3, false, TEXTS[1])}{row(4, false, TEXTS[2])}</div>
}

const LINE = "ssh -N -L 5432:db.internal:5432 bastion.example.com"
/* One desktop: the line is copied, the shortcut is pressed, and the panel opens when it is ready. */
function Side({ step, open, keys, look, bar, why, children }: { step: number; open: boolean; keys: string[]; look: string; bar: React.ReactNode; why: React.ReactNode; children: React.ReactNode }) {
  const caps = step === 1 ? ["Ctrl", "C"] : step > 1 ? keys : []
  return <div className="min-w-0"><div className={`relative flex h-[27rem] flex-col justify-end overflow-hidden ${look}`} aria-hidden="true">
    <div className="absolute inset-x-4 top-4 rounded bg-white p-3 pb-24 font-mono text-[.8rem] text-ink"><span className={step > 0 ? "bg-row text-white" : ""}>{LINE}</span></div>
    <div className="absolute inset-x-0 top-24 flex justify-center gap-1.5">{caps.map((k) => <kbd key={k} className="rounded-md border border-b-4 border-[#0005] bg-white px-3 py-1 text-ink shadow-lg">{k}</kbd>)}</div>
    {step > 1 && !open && <i className="absolute top-52 left-1/2 -ml-4 h-8 w-8 animate-spin rounded-full border-4 border-[#0067c033] border-t-[#0067c0]" />}
    <div className="mx-auto flex h-[20.5rem] w-[min(21rem,calc(100%-1.5rem))] flex-col justify-end" style={{ opacity: open ? 1 : 0, transform: open ? "none" : "translateY(12px)", transition: open ? "opacity .1s, transform .14s cubic-bezier(.2,.8,.2,1)" : "none" }}>{children}</div>{bar}</div>
    <p className="mt-2">{why}</p></div>
}

/* 0 still, 1 copied, 2 shortcut pressed, 3 cliphistory is open, 4 Windows is open too. */
const WAIT = [600, 1100, 90, 1900]
export default function Race() {
  const [step, setStep] = useState(4), box = useRef<HTMLDivElement>(null)
  useEffect(() => { if (step < 4) { const t = setTimeout(() => setStep(step + 1), WAIT[step]); return () => clearTimeout(t) } }, [step])
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const see = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setStep(0); see.disconnect() } }, { threshold: 0.5 })
    see.observe(box.current!); return () => see.disconnect()
  }, [])
  return <div ref={box}><div className="grid gap-6 md:grid-cols-2">
    <Side step={step} open={step > 3} keys={["Win", "V"]} why={<><b>Windows 11</b> loads <code>edgehtml.dll</code>, a web engine.</>} look="bg-[linear-gradient(160deg,#cfe3f7,#8db9e8_55%,#4a86cf)] font-[Segoe_UI,var(--font-sans)]" bar={<div className="mt-3 flex h-9 items-center justify-center gap-3 bg-[#eef3f9e6]"><span className="grid h-4 w-4 grid-cols-2 gap-px">{[0, 1, 2, 3].map((i) => <i key={i} className="bg-[#0067c0]" />)}</span><i className="h-4 w-4 rounded-full border-2 border-[#555]" /><i className="h-4 w-4 rounded-sm bg-[#6b8fb5]" /></div>}><WinPanel /></Side>
    <Side step={step} open={step > 2} keys={["Super", "V"]} why={<><b>cliphistory</b> is 9 MB of Rust that draws the list.</>} look="bg-[url(/moon.png)] bg-[position:50%_0] bg-[length:auto_100%] [image-rendering:pixelated]" bar={<div className="mt-3 flex h-9 items-center justify-between bg-night px-3 font-mono text-xs text-mist"><span className="bg-row px-2 text-white">1</span><span>Linux</span></div>}><OurPanel /></Side></div>
    <button type="button" className="btn mt-5" onClick={() => setStep(0)} disabled={step < 4}>Play it again</button></div>
}
