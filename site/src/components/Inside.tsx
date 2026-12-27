/* The four processes, as windows of a tiling desktop. The keys choose the moment, and each window shows what it does then.
   The JSON is what the programs really send. The moving light is Magic UI's Animated Beam. */
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react"
import { AnimatedBeam } from "@/components/ui/animated-beam"

const KEYS: [string[], string][] = [[["Ctrl", "C"], "You copy"], [["Super", "V"], "You open the history"], [["Enter"], "You choose"]]
const ROWS: [number, string][] = [[42, "ssh -N -L 5432:db.internal:5432 bastion.example.com"], [41, "[image] 900x480"], [40, "kubectl -n prod rollout undo deploy/api"]]
const Json = ({ to, children }: { to: string; children: string }) => <p className="font-mono text-[.8rem] leading-relaxed break-words transition-[opacity,translate] duration-300 starting:-translate-x-3 starting:opacity-0"><span className="text-mist">{to} </span><span className="text-focus">{children}</span></p>

function Proc({ at, name, state, on, idle, children, className = "" }: { at: RefObject<HTMLDivElement | null>; name: string; state: string; on: boolean; idle?: string; children?: ReactNode; className?: string }) {
  const off = state === "not running"
  return <div ref={at} className={`relative z-10 flex min-h-36 min-w-0 flex-col border-2 ${on ? "border-focus bg-[#0a1115]" : off ? "border-dashed border-line bg-night" : "border-line bg-[#0a1115]"} ${className}`}>
    <div className={`flex justify-between gap-3 px-3 py-1 font-mono text-[.8125rem] ${on ? "bg-focus text-ink" : "text-mist"}`}><h3 className="truncate font-normal">{name}</h3><span className="shrink-0">{state}</span></div>
    <div className="grid min-w-0 flex-1 content-center gap-3 p-3 *:min-w-0">{on ? children : <p className="text-mist">{idle}</p>}</div></div>
}

export default function Inside() {
  const [step, setStep] = useState(0), auto = useRef(false)
  const box = useRef<HTMLDivElement>(null), clip = useRef<HTMLDivElement>(null), core = useRef<HTMLDivElement>(null), picker = useRef<HTMLDivElement>(null), paster = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const see = new IntersectionObserver(([e]) => { if (e.isIntersecting) { auto.current = true; setStep(0); see.disconnect(); timers.push(setTimeout(() => auto.current && setStep(1), 3000), setTimeout(() => auto.current && setStep(2), 6000)) } }, { threshold: 0.5 })
    const timers: ReturnType<typeof setTimeout>[] = []
    see.observe(box.current!); return () => { see.disconnect(); timers.forEach(clearTimeout) }
  }, [])
  const beam = (from: RefObject<HTMLDivElement | null>, to: RefObject<HTMLDivElement | null>, reverse = false) => <AnimatedBeam key={`${step}${reverse}`} containerRef={box} fromRef={from} toRef={to} reverse={reverse} pathColor="#6ee7c8" pathOpacity={0.8} gradientStartColor="#e8f1f3" gradientStopColor="#6ee7c8" duration={1.6} repeatDelay={0.8} />

  return <>
    <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Moment">{KEYS.map(([keys, what], i) => <button key={what} type="button" aria-pressed={step === i} onClick={() => { auto.current = false; setStep(i) }}
      className={`flex cursor-pointer items-center gap-3 border-2 px-3 py-2 ${step === i ? "border-focus text-white" : "border-line text-mist hover:border-mist hover:text-white"}`}><span className="flex gap-1">{keys.map((k) => <kbd key={k} className="key">{k}</kbd>)}</span>{what}</button>)}</div>
    <div ref={box} className="relative grid gap-6 lg:min-h-[26rem] lg:grid-cols-[1fr_1.2fr_1fr] lg:grid-rows-2 lg:gap-x-14">
      <Proc at={clip} name="clipboard-wayland" state={step === 1 ? "asleep" : "awake"} on={step !== 1} idle="Nothing to do until you copy or choose." className="lg:row-span-2">
        {step === 0 ? <><p>The compositor says that the clipboard changed.</p><Json to=">">{'{"type":"event","content":{"kind":"text","text":"ssh -N -L 5432:…"}}'}</Json></>
          : <><Json to="<">{'{"type":"set_clipboard","content":{…}}'}</Json><p>It owns the clipboard now.</p><Json to=">">{'{"type":"claimed"}'}</Json></>}</Proc>
      <Proc at={core} name="cliphistory" state="awake" on className="lg:row-span-2">
        <div className="font-mono text-[.8rem]"><p className="mb-1 text-mist">history.db</p>{ROWS.map(([id, text], i) => <p key={id + (i ? "" : `-${step}`)} className={`flex gap-3 px-2 py-1 ${i ? "text-mist" : "bg-row text-white transition-[opacity,translate] duration-300 starting:-translate-y-2 starting:opacity-0"}`}><span>{id}</span><span className="truncate">{text}</span></p>)}</div>
        {step === 0 && <p>Saves it in SQLite and goes back to sleep.</p>}
        {step === 1 && <><p>Starts the picker with the list.</p><Json to=">">{'{"entries":[{"id":42,"kind":"text",…}]}'}</Json></>}
        {step === 2 && <><Json to="<">{'{"outcome":"selected","id":42}'}</Json><p>Fills the clipboard, then asks for the paste.</p></>}</Proc>
      <Proc at={picker} name="picker" state={step === 1 ? "open" : "not running"} on={step === 1} idle="Starts with the shortcut and exits when you choose.">
        <div className="border border-focus bg-[#1b1b1b] p-1.5 text-[.8rem] text-white transition-[opacity,scale] duration-200 starting:scale-95 starting:opacity-0"><p className="mb-1 bg-[#0a0a0a] px-2 text-[#9a9a9a]">filter…</p>{ROWS.map(([id, text], i) => <p key={id} className={`truncate px-2 ${i ? "" : "bg-row"}`}>{text}</p>)}</div><p>Draws one window with OpenGL.</p></Proc>
      <Proc at={paster} name="paster-uinput" state={step === 2 ? "awake" : "asleep"} on={step === 2} idle="Waits for the next paste.">
        <p className="flex items-center gap-1.5"><kbd className="key">Shift</kbd><kbd className="key">Insert</kbd></p><p>A virtual keyboard pastes in your window.</p></Proc>
      {step === 0 && beam(clip, core)}{step === 1 && beam(core, picker)}{step === 2 && <>{beam(clip, core, true)}{beam(core, paster)}</>}
    </div></>
}
