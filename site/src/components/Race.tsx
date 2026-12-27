/* Two recordings of real programs that got the same keys, side by side. They play together, and the keys below follow the film. */
import { useEffect, useRef, useState, type ReactNode } from "react"

type Cue = [from: number, to: number, keys: string[]]
export default function Race({ films, width, height, cues, names, notes }: { films: [string, string]; width: number; height: number; cues: Cue[]; names: [string, string]; notes: [ReactNode, ReactNode] }) {
  const box = useRef<HTMLDivElement>(null), [now, setNow] = useState(0), [done, setDone] = useState(true)
  const both = () => [...box.current!.querySelectorAll("video")]
  const play = () => { setDone(false); both().forEach((v) => { v.currentTime = 0; void v.play().catch(() => setDone(true)) }) }
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const see = new IntersectionObserver(([e]) => { if (e.isIntersecting) { play(); see.disconnect() } }, { threshold: 0.4 })
    see.observe(box.current!); return () => see.disconnect()
  }, [])
  useEffect(() => {
    if (done) return
    let id = requestAnimationFrame(function tick() { setNow(both()[0].currentTime); id = requestAnimationFrame(tick) }); return () => cancelAnimationFrame(id)
  }, [done])
  const cue = done ? undefined : cues.find(([from, to]) => now >= from && now < to)
  return <div ref={box}>
    <div className="grid gap-5 sm:grid-cols-2">{films.map((film, i) => <figure key={film} className="m-0 min-w-0">
      <video src={film} width={width} height={height} className="block h-auto w-full border-2 border-line" muted playsInline preload="auto" onEnded={i ? undefined : () => setDone(true)} aria-label={`${names[i]}, recorded`} />
      <figcaption className="mt-3"><b className="block text-white">{names[i]}</b><span className="text-mist">{notes[i]}</span></figcaption></figure>)}</div>
    <div className="mt-5 flex min-h-11 items-center gap-4"><button type="button" className="btn" onClick={play} disabled={!done}>Play it again</button>
      <span className="flex gap-1" aria-hidden="true">{cue?.[2].map((k) => <kbd key={k} className="key">{k}</kbd>)}</span></div></div>
}
