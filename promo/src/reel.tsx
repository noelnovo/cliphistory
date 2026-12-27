import type { CSSProperties, ReactNode } from "react"
import { AbsoluteFill, Audio, Easing, Freeze, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame } from "remotion"
import "./reel.css"
import { LENGTH, PLAN, VOICE, type Scene } from "./script"

const wait = delayRender("fonts")
Promise.all([["IBM Plex Sans", "ibm-plex-sans-latin-wght-normal", "100 700"], ["IBM Plex Mono", "ibm-plex-mono-latin-400-normal", "400"], ["Departure Mono", "departure-mono-latin-400-normal", "400"]]
  .map(([name, file, weight]) => new FontFace(name, `url(${staticFile(`${file}.woff2`)})`, { weight }).load())).then((all) => { all.forEach((f) => (document.fonts as unknown as Set<FontFace>).add(f)); continueRender(wait) })

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const
const soft = Easing.inOut(Easing.cubic)
const ramp = (f: number, from: number, to: number, easing: (n: number) => number = Easing.out(Easing.cubic)) => interpolate(f, [from, to], [0, 1], { ...clamp, easing })
const pop = (f: number, at: number) => spring({ frame: f - at, fps: 30, config: { damping: 18, stiffness: 150, mass: 0.7 } })
const press = (f: number, at: number) => interpolate(f, [at - 3, at, at + 7], [0, 1, 0], clamp)
/* Enters from below. */
const rise = (f: number, at: number, by = 70): CSSProperties => { const p = pop(f, at); return { opacity: Math.min(1, p * 2), transform: `translateY(${(1 - p) * by}px)` } }

type Part = { f: number; at: number[] }
const Sound = ({ at, file, volume = 0.4 }: { at: number; file: string; volume?: number }) => <Sequence from={Math.max(0, at)} layout="none"><Audio src={staticFile(`audio/${file}.mp3`)} volume={volume} /></Sequence>
const Typed = ({ f, at, text, speed = 1.1 }: { f: number; at: number; text: string; speed?: number }) => <>{text.slice(0, Math.max(0, Math.floor((f - at) * speed)))}</>
function Keys({ f, at, names, y, small }: { f: number; at: number; names: string[]; y: number; small?: boolean }) {
  return <div className={small ? "keys small" : "keys"} style={{ top: y, ...(small ? { opacity: ramp(f, at - 8, at - 3) * (1 - ramp(f, at + 24, at + 32)) } : {}) }}>{names.map((k, i) => { const d = press(f, at + i * 3); return <kbd key={k} style={{ transform: `translateY(${d * 12}px)`, boxShadow: `0 ${16 - d * 12}px 0 #9aa8bf` }}>{k}</kbd> })}</div>
}

const TEXTS = ["ssh -N -L 5432:db.internal:5432 bastion.example.com", "kubectl -n prod rollout undo deploy/api", "panicked at src/pool.rs:88: called `Option::unwrap()` on a `None` value"]
const Icon = ({ d, size = 40 }: { d: string; size?: number }) => <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
const TABS = ["M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0", "M9 10h.01M15 10h.01M8 14.5c2 2.5 6 2.5 8 0M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0", "M4 6h16v12H4zM9 10H7v4h2v-2M12 10v4M15 14v-4h2.5M15 12h2", "M7 9h.01M7 15h.01M12 15h4M17 7c2 3 2 7 0 10", "M6 19h4v-2c-6-3-5-11 2-11s8 8 2 11v2h4", "M9 5H6v15h12V5h-3M9 3.5h6v3H9z"]
const Card = ({ children }: { children: ReactNode }) => <div className="card">{children}<i style={{ top: 4 }}><Icon d="M6 12h.01M12 12h.01M18 12h.01" size={34} /></i><i style={{ bottom: 6 }}><Icon d="M9 4h6l-1 6 3 3H7l3-3zM12 13v7" size={34} /></i></div>
/* The Win+V panel of Windows 11, drawn. 700 px wide. */
const WinPanel = () => <div className="panel"><div className="grip" /><div className="tabs">{TABS.map((d, i) => <span key={d} className={i === 5 ? "on" : ""}><Icon d={d} /></span>)}</div>
  <div className="bar"><b>Portapapeles</b><span>Borrar todo</span></div><Card>{TEXTS[0]}</Card><Card><Img src={staticFile("chart.png")} /></Card><Card>{TEXTS[1]}</Card><Card>{TEXTS[2]}</Card></div>
/* The picker of cliphistory, drawn. 700 px wide. */
const OurPanel = () => <div className="picker"><div className="filter">filter…</div>{[TEXTS[0], null, TEXTS[1], TEXTS[2]].map((t, i) => <div key={i} className={i ? "" : "on"}><i>[00{i + 1}]</i>{t ?? <Img src={staticFile("chart.png")} />}</div>)}</div>

/* 1. The same copy and the same shortcut on both. The waits are chosen, not measured. */
const Race = ({ f, at }: Part) => {
  const copy = at[0] + 26, open = at[1] + 24, ours = open + 4, theirs = at[3] + 44
  const side = (x: number, name: string, desk: ReactNode, keys: string[], panel: ReactNode, show: number) => <div className="at side" style={{ left: x }}>{desk}
    <b>{name}</b><div className="line"><span style={{ backgroundSize: `${ramp(f, copy - 18, copy - 4, Easing.linear) * 100}% 100%`, color: f > copy - 10 ? "#fff" : "#17202b" }}>{TEXTS[0]}</span></div>
    {f < open - 10 ? <Keys f={f} at={copy} names={["Ctrl", "C"]} y={330} small /> : <Keys f={f} at={open} names={keys} y={330} small />}
    {f > open + 6 && f < show && <div className="busy" style={{ transform: `rotate(${f * 11}deg)` }} />}
    <div className="at mini" style={{ left: 15, top: 470, ...(f < show ? { opacity: 0 } : rise(f, show, 24)) }}>{panel}</div></div>
  return <AbsoluteFill>
    {side(40, "Windows 11", <AbsoluteFill className="desk" />, ["Win", "V"], <WinPanel />, theirs)}
    {side(555, "cliphistory", <AbsoluteFill style={{ background: "#22333b" }}><div className="sun" style={{ bottom: 0, backgroundImage: `url(${staticFile("moon.png")})` }} /></AbsoluteFill>, ["Super", "V"], <OurPanel />, ours)}
    <div className="note" style={{ top: 1375 }}>Simulación. Los tiempos no están medidos.</div>
    <Sound at={copy - 2} file="key" /><Sound at={open - 2} file="key" /><Sound at={open + 2} file="key" /><Sound at={ours} file="done" volume={0.3} /><Sound at={theirs} file="tap" volume={0.3} />
  </AbsoluteFill>
}

/* 2. What each one loads. */
const Why = ({ f, at }: Part) => {
  const col = (x: number, y: number, name: string, small: string, cls: string, a: number) => <div className={`box ${cls}`} style={{ left: x, width: 455, top: y, height: 200, padding: "0 20px", display: "grid", placeContent: "center", textAlign: "center", ...rise(f, a, 40) }}><b style={{ fontSize: 46 }}>{name}</b><span style={{ fontSize: 32 }}>{small}</span></div>
  const name = (x: number, t: string) => <div className="at" style={{ left: x, top: 330, width: 455, textAlign: "center", fontWeight: 700, fontSize: 50 }}>{t}</div>
  return <AbsoluteFill>{name(70, "Win + V")}{name(555, "cliphistory")}
    {col(70, 440, "TextInputHost", "emojis, teclado, historial", "dark", 6)}{col(70, 670, "XAML", "la interfaz", "dark", 16)}{col(70, 900, "edgehtml.dll", "motor web", "old", 28)}
    {col(555, 440, "Rust", "9 MB", "mint", at[1])}{col(555, 670, "OpenGL", "pinta la lista", "mint", at[2])}
    <div className="note" style={{ top: 1200, opacity: ramp(f, 40, 52) }}>edgehtml.dll sale en una traza de Windows 11 25H2<br />publicada en el foro de Microsoft</div>
    {[6, 16, 28, at[1], at[2]].map((a) => <Sound key={a} at={a} file="tap" volume={0.3} />)}</AbsoluteFill>
}

/* 3. The daemon sleeps until the compositor tells it that something was copied. */
const Sleep = ({ f, at }: Part) => {
  const go = at[1] + 14, save = go + 34, awake = f >= go + 16 && f < save + 40
  const down = (from: number) => ramp(f, from, from + 18, soft)
  const dot = (from: number, y: number, h: number) => f > from && f < from + 18 && <div className="at" style={{ left: 523, top: y + down(from) * h, width: 34, height: 34, borderRadius: 17, background: "#6ee7c8" }} />
  return <AbsoluteFill>
    <div className="box dark" style={{ left: 190, right: 190, top: 240, textAlign: "center" }}><b>Compositor</b>{f > go - 14 ? "has copiado algo" : "Wayland o X11"}</div>
    {[[418, 162], [830, 160]].map(([y, h]) => <div key={y} className="at" style={{ left: 537, top: y, width: 6, height: h, background: "#3b5560" }} />)}
    <div className={awake ? "box mint" : "box dark"} style={{ left: 190, right: 190, top: 580, height: 250, textAlign: "center" }}><b style={{ fontSize: 60, marginTop: 14 }}>cliphistory</b>{awake ? "despierto" : <>durmiendo{["", ".", "..", "..."][Math.floor(f / 14) % 4]}</>}</div>
    {dot(go, 410, 150)}{dot(save, 830, 140)}
    <div className="box dark" style={{ left: 190, right: 190, top: 990, textAlign: "center" }}><b>SQLite</b>{f > save + 18 ? "guardado en 5 ms" : "historial"}</div>
    <div className="num" style={{ left: 90, top: 1235, fontSize: 121, color: "#6ee7c8", ...rise(f, at[2]) }}>8 MB</div><div className="num" style={{ left: 570, top: 1235, fontSize: 121, color: "#6ee7c8", ...rise(f, at[2] + 34) }}>0 CPU</div>
    <div className="note" style={{ top: 1378, opacity: ramp(f, at[2] + 10, at[2] + 20) }}>Con 500 entradas. CPU medida durante 60 s en reposo.</div>
    <Sound at={go - 14} file="key" /><Sound at={go + 14} file="tap" /><Sound at={save + 16} file="tap" volume={0.3} />
  </AbsoluteFill>
}

/* A real recording. Each part plays from one of its moments, and then waits for the next line. */
function Take({ f, file, parts, cam, back }: { f: number; file: string; parts: [number, number, number][]; cam: [number, number][]; back?: string }) {
  const p = parts.filter((x) => f >= x[0]).pop() ?? parts[0], now = Math.min(p[2], p[1] + (f - p[0]) / 30)
  const y = interpolate(f, cam.map((c) => c[0]), cam.map((c) => c[1]), { ...clamp, easing: soft })
  return <AbsoluteFill style={{ background: back }}><AbsoluteFill style={{ transform: `translateY(${y}px)` }}><Freeze frame={Math.max(0, Math.round(now * 30))}><OffthreadVideo src={staticFile(file)} muted /></Freeze></AbsoluteFill></AbsoluteFill>
}
const Text = ({ f, at }: Part) => {
  const open = at[2] + 14, type = at[3] + 4, enter = at[4] + 8
  return <><Take f={f} file="text.mp4" back="#141b25" parts={[[0, 0, 1.6], [open, 1.7, 3.1], [type, 3.15, 4.8], [enter, 4.95, 7.5]]} cam={[[0, 420], [open - 4, 420], [open + 16, -80], [enter + 8, -80], [enter + 28, 420]]} />
    <Keys f={f} at={open} names={["Super", "V"]} y={1345} small /><Keys f={f} at={type + 6} names={["s", "s", "h"].map((k, i) => (i === 1 ? "s " : k))} y={1345} small /><Keys f={f} at={enter} names={["Enter"]} y={1345} small />
    <Sound at={2} file="wrong" volume={0.25} />{[open, open + 3, type + 6, type + 12, type + 18, enter].map((a) => <Sound key={a} at={a - 2} file="key" />)}<Sound at={enter + 14} file="done" volume={0.3} /></>
}
const Picture = ({ f, at }: Part) => {
  const open = at[2] - 8, move = open + 48, enter = at[3] + 4
  return <><Take f={f} file="image.mp4" back="#f6f5f4" parts={[[0, 0, 1.6], [open, 1.85, 3.4], [move, 3.7, 4.7], [enter, 4.9, 8.1]]} cam={[[0, 190], [open - 4, 190], [open + 16, -80], [enter + 8, -80], [enter + 30, 190]]} />
    <div className="plate" />
    <Keys f={f} at={open} names={["Super", "V"]} y={1300} small /><Keys f={f} at={move + 3} names={["↓"]} y={1300} small /><Keys f={f} at={enter} names={["Enter"]} y={1300} small />
    {[open, open + 3, move + 2, enter].map((a) => <Sound key={a} at={a - 2} file="key" />)}<Sound at={enter + 32} file="done" volume={0.3} /></>
}

/* 6. Where it works, and then the real page. */
const End = ({ f, at }: Part) => {
  const url = "cliphistory.noelnovo.dev", go = at[2] - 4, open = ramp(f, go + 34, go + 58), typed = Math.floor(ramp(f, go + 4, go + 32, Easing.linear) * url.length)
  return <AbsoluteFill>
    <div style={{ opacity: 1 - ramp(f, go - 8, go) }}><div className="sun" style={{ backgroundImage: `url(${staticFile("moon.png")})` }} /><div className="head" style={{ top: 330, ...rise(f, 0) }}>Dónde funciona</div>
      {[["Sway, Hyprland", "sí", 6], ["X11", "sí", 24], ["GNOME", "sí", at[1] + 2], ["KDE Plasma 6", "sí", at[1] + 20]].map(([a, b, n], i) => <div key={a} className="row" style={{ top: 500 + i * 130, ...rise(f, n as number, 40) }}><span>{a}</span><span>{b}</span></div>)}</div>
    {f >= go && <><div className="address" style={rise(f, go)}>{url.slice(0, typed)}<i style={{ opacity: f < go + 40 ? 1 : 0 }} /></div>
      <div className="page" style={{ transform: `translateY(${(1 - open) * 1500}px)` }}><Img src={staticFile("site.jpg")} style={{ transform: `translateY(${-ramp(f, go + 80, go + 210, soft) * 1240}px)` }} /></div></>}
    {[0, 6, 12, 18, 24].map((n) => <Sound key={n} at={go + 5 + n} file="key" volume={0.3} />)}<Sound at={go + 32} file="swoosh" volume={0.3} />
  </AbsoluteFill>
}

const SCENES: Record<Scene, (p: Part) => ReactNode> = { race: Race, why: Why, sleep: Sleep, text: Text, image: Picture, end: End }
function Play({ plan }: { plan: (typeof PLAN)[number] }) {
  const f = useCurrentFrame(), View = SCENES[plan.name], i = plan.at.filter((a) => f >= a).length - 1
  return <AbsoluteFill className="reel">{View({ f, at: plan.at })}<div className="sub" style={{ opacity: ramp(f, plan.at[i], plan.at[i] + 4) }}>{plan.lines[i].t}</div></AbsoluteFill>
}
export const Reel = () => <AbsoluteFill className="reel">
  {PLAN.map((p, i) => <Sequence key={p.name} from={p.from} durationInFrames={(PLAN[i + 1]?.from ?? LENGTH) - p.from}><Play plan={p} /></Sequence>)}
  <Audio src={staticFile("audio/music-623.mp3")} loop volume={(n) => (VOICE ? 0.14 : 0.55) * interpolate(n, [0, 10, LENGTH - 45, LENGTH - 2], [0, 1, 1, 0], clamp)} />
  {VOICE && <Audio src={staticFile("voice.wav")} />}
</AbsoluteFill>
