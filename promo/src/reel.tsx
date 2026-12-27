import type { CSSProperties, ReactNode } from "react"
import { AbsoluteFill, Audio, Easing, Freeze, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame } from "remotion"
import "./reel.css"
import { LENGTH, PLAN, VOICE, WIN, type Scene } from "./script"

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

const TEXTS = ["panicked at src/pool.rs:88: called `Option::unwrap()` on a `None` value", "kubectl -n prod rollout undo deploy/api", "ssh -N -L 5432:db.internal:5432 bastion.example.com"]
const Icon = ({ d, size = 40 }: { d: string; size?: number }) => <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
const TABS = ["M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0", "M9 10h.01M15 10h.01M8 14.5c2 2.5 6 2.5 8 0M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0", "M4 6h16v12H4zM9 10H7v4h2v-2M12 10v4M15 14v-4h2.5M15 12h2", "M7 9h.01M7 15h.01M12 15h4M17 7c2 3 2 7 0 10", "M6 19h4v-2c-6-3-5-11 2-11s8 8 2 11v2h4", "M9 5H6v15h12V5h-3M9 3.5h6v3H9z"]
const Card = ({ children }: { children: ReactNode }) => <div className="card">{children}<i style={{ top: 4 }}><Icon d="M6 12h.01M12 12h.01M18 12h.01" size={34} /></i><i style={{ bottom: 6 }}><Icon d="M9 4h6l-1 6 3 3H7l3-3zM12 13v7" size={34} /></i></div>
/* The Win+V panel of Windows 11, drawn. 700 px wide. */
const WinPanel = () => <div className="panel"><div className="grip" /><div className="tabs">{TABS.map((d, i) => <span key={d} className={i === 5 ? "on" : ""}><Icon d={d} /></span>)}</div>
  <div className="bar"><b>Portapapeles</b><span>Borrar todo</span></div><Card>{TEXTS[0]}</Card><Card><Img src={staticFile("chart.png")} /></Card><Card>{TEXTS[1]}</Card><Card>{TEXTS[2]}</Card></div>
/* The picker of cliphistory, drawn. 700 px wide. */
const OurPanel = () => <div className="picker"><div className="filter">filter…</div>{[TEXTS[0], null, TEXTS[1], TEXTS[2]].map((t, i) => <div key={i} className={i ? "" : "on"}><i>[00{i + 1}]</i>{t ?? <Img src={staticFile("chart.png")} />}</div>)}</div>

/* 1. The wait. The user's own recording can replace the drawing. */
const Win = ({ f, at }: Part) => {
  const push = 1 + 0.05 * ramp(f, 20, at[2] + 60, soft), show = at[2] + 16, turn = f * 11
  return <AbsoluteFill className="desk">{WIN ? <OffthreadVideo src={staticFile("win.mp4")} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "50% 60%" }}>
    <div className="pad"><div className="padbar"><span>notas.txt: Bloc de notas</span><span>─&ensp;□&ensp;✕</span></div><p>El comando para el túnel era<br /><u style={{ opacity: Math.floor(f / 16) % 2 }} /></p></div>
    <div className="at" style={{ left: 190, top: 525, ...(f < show ? { opacity: 0 } : rise(f, show, 60)) }}><WinPanel /></div>
    {f > 30 && f < show && <div className="busy" style={{ transform: `rotate(${turn}deg)` }} />}
    <div className="tasks"><span className="logo">{[0, 1, 2, 3].map((i) => <i key={i} />)}</span><i style={{ borderRadius: 30, border: "6px solid #555" }} /><i style={{ background: "#e8b43c" }} /><i style={{ background: "#4a86cf" }} /></div></AbsoluteFill>}
    <Keys f={f} at={20} names={["Win", "V"]} y={150} /><div className="subpad" />
    <Sound at={18} file="key" /><Sound at={22} file="key" /><Sound at={show} file="tap" volume={0.3} />
    <div className="note" style={{ top: 1660, color: "#33455f" }}>Recreación de Windows 11. La espera no está medida.</div>
  </AbsoluteFill>
}

/* 2. What Win+V brings with it. Each layer goes under the last one, and the camera goes down. */
const Stack = ({ f, at }: Part) => {
  const down = ramp(f, at[4] - 8, at[4] + 22, soft) * 170
  return <AbsoluteFill className="pale"><div style={{ transform: `translateY(${-down}px)`, height: "100%" }}>
    <div className="keys" style={{ top: 260, ...rise(f, 0) }}><kbd>Win</kbd><kbd>V</kbd></div>
    <div className="box" style={{ left: 70, right: 70, top: 500, ...rise(f, at[1] + 24) }}><b>TextInputHost.exe</b><div className="chips">{["portapapeles", "emojis", "teclado táctil"].map((c, i) => <span key={c} style={{ opacity: ramp(f, at[2] + i * 9 - 10, at[2] + i * 9) }}>{c}</span>)}</div></div>
    <div className="box" style={{ left: 70, right: 70, top: 750, ...rise(f, at[3] + 8) }}><b>XAML</b>La capa de interfaz de Windows</div>
    <div className="box old" style={{ left: 70, right: 70, top: 950, ...rise(f, at[4] + 22), ...(f > at[6] - 2 ? { opacity: 1, transform: `scale(${1 + 0.055 * pop(f, at[6])})` } : {}) }}><b>edgehtml.dll</b><span style={{ opacity: ramp(f, at[5], at[5] + 10) }}>Motor de Edge Legacy, retirado en 2021</span></div>
    <div className="term" style={{ left: 70, right: 70, top: 1200, ...rise(f, at[7]) }}><i>C:\&gt;</i> <Typed f={f} at={at[7] + 22} text={"tasklist /m edgehtml.dll"} speed={0.7} /></div>
    <div className="note" style={{ top: 1340, opacity: ramp(f, at[4] + 30, at[4] + 42) }}>Fuentes: traza de Windows 11 25H2 y registro de fallos de 21H2,<br />publicados por usuarios en los foros de Microsoft</div>
  </div>{[at[1] + 24, at[3] + 8, at[4] + 22].map((a) => <Sound key={a} at={a} file="tap" volume={0.35} />)}{[0, 6, 12, 18, 24].map((n) => <Sound key={n} at={at[7] + 22 + n} file="key" volume={0.25} />)}</AbsoluteFill>
}

/* 3. The other options on Linux, with the commands from cliphist's own README. */
const Linux = ({ f, at }: Part) => <AbsoluteFill>
  <div className="head" style={{ top: 250, ...rise(f, 0) }}>En Linux hay opciones</div>
  <div className="term" style={{ left: 70, right: 70, top: 460, height: 440, ...rise(f, at[1] - 6), filter: `brightness(${1 - 0.45 * ramp(f, at[2] - 4, at[2] + 10)})` }}><i>$</i> <Typed f={f} at={at[1]} text="wl-paste --watch cliphist store" />{"\n"}<i>$</i> <Typed f={f} at={at[1] + 32} text={"cliphist list \\\n  | wofi -S dmenu \\\n  | cliphist decode \\\n  | wl-copy"} speed={1.3} /></div>
  <div className="box dark" style={{ left: 70, right: 70, top: 950, ...rise(f, at[2]), filter: `brightness(${1 - 0.45 * ramp(f, at[3] - 4, at[3] + 10)})` }}><b>CopyQ</b>Pestañas, scripts, editor. Usa Qt.</div>
  <div className="box amber" style={{ left: 70, right: 70, top: 1170, background: "#fabd2f", ...rise(f, at[3] + 6) }}><b>Una lista, y ya</b>Wayland y X11, con ventana propia</div>
  <Sound at={at[1]} file="key" volume={0.25} /><Sound at={at[1] + 8} file="key" volume={0.25} /><Sound at={at[1] + 34} file="key" volume={0.25} /><Sound at={at[3] + 6} file="tap" />
</AbsoluteFill>

/* 4. The daemon sleeps until the compositor tells it that something was copied. */
const Sleep = ({ f, at }: Part) => {
  const go = at[3] + 26, save = at[4] + 8, awake = f >= go + 16 && f < save + 40
  const down = (from: number) => ramp(f, from, from + 18, soft)
  const dot = (from: number, y: number, h: number) => f > from && f < from + 18 && <div className="at" style={{ left: 523, top: y + down(from) * h, width: 34, height: 34, borderRadius: 17, background: "#fabd2f" }} />
  return <AbsoluteFill>
    <div className="box dark" style={{ left: 190, right: 190, top: 240, textAlign: "center", ...rise(f, at[2] - 4) }}><b>Compositor</b>{f > go - 14 ? "has copiado algo" : "Wayland o X11"}</div>
    {[[418, 152, at[2] + 4], [832, 152, at[4] - 6]].map(([y, h, a]) => <div key={y} className="at" style={{ left: 537, top: y, width: 6, height: h * ramp(f, a, a + 12), background: "#665c54" }} />)}
    <div className={awake ? "box" : "box dark"} style={{ left: 190, right: 190, top: 580, height: 250, textAlign: "center", ...rise(f, 6), ...(awake ? { background: "#fabd2f" } : {}) }}><b style={{ fontSize: 60, marginTop: 14 }}>cliphistory</b>{awake ? "despierto" : <>durmiendo{["", ".", "..", "..."][Math.floor(f / 14) % 4]}</>}</div>
    {dot(go, 410, 150)}{dot(save, 830, 140)}
    <div className="box blue" style={{ left: 190, right: 190, top: 990, textAlign: "center", ...rise(f, at[4] - 8) }}><b>SQLite</b>{f > save + 18 ? "guardado en 5 ms" : "historial"}</div>
    <div className="num" style={{ left: 90, top: 1235, fontSize: 121, color: "#fabd2f", ...rise(f, at[5]) }}>8 MB</div><div className="num" style={{ left: 570, top: 1235, fontSize: 121, color: "#fabd2f", ...rise(f, at[5] + 34) }}>0 CPU</div>
    <div className="note" style={{ top: 1378, color: "#cbbd9c", opacity: ramp(f, at[5] + 10, at[5] + 20) }}>Con 500 entradas. CPU medida durante 60 s en reposo.</div>
    <Sound at={go - 14} file="key" /><Sound at={go + 14} file="tap" /><Sound at={save + 16} file="tap" volume={0.3} />
  </AbsoluteFill>
}

/* 5. Both paths from the shortcut to the list, side by side. */
const Fast = ({ f, at }: Part) => {
  const n = Math.round(88 * ramp(f, at[4], at[4] + 22, Easing.linear)), up = ramp(f, at[4] - 10, at[4] + 8, soft)
  const col = (x: number, y: number, name: string, cls: string, a: number, h = 130) => <div className={`box ${cls}`} style={{ left: x, width: 455, top: y, height: h, padding: "0 20px", display: "grid", placeContent: "center", textAlign: "center", ...rise(f, a, 40) }}><b style={{ fontSize: 42 }}>{name}</b></div>
  return <AbsoluteFill className="pale">
    <div className="at" style={{ left: 70, top: 250, width: 455, textAlign: "center", fontWeight: 700, fontSize: 48 }}>Win + V</div><div className="at" style={{ left: 555, top: 250, width: 455, textAlign: "center", fontWeight: 700, fontSize: 48 }}>cliphistory</div>
    {col(70, 340, "TextInputHost", "", 4)}{col(70, 490, "XAML", "", 8)}{col(70, 640, "edgehtml.dll", "old", 12)}<div className="at mini" style={{ left: 70, top: 790, height: 200, ...rise(f, 16, 40) }}><WinPanel /></div>
    {col(555, 340, "Rust, 9 MB", "blue", at[1])}{col(555, 490, "OpenGL", "blue", at[2] + 6)}<div className="at mini" style={{ left: 555, top: 640, height: 350, ...rise(f, at[2] + 20, 40) }}><OurPanel /></div>
    <div className="at" style={{ left: 70, right: 70, top: 1080, textAlign: "center", fontSize: 76, fontWeight: 750, opacity: ramp(f, at[3] - 4, at[3] + 4) * (1 - up), color: "#5a6a84" }}>{["motor web", "Qt", "GTK"].map((x, i) => <span key={x} style={{ margin: "0 26px" }}><span className="strike" style={{ "--s": ramp(f, at[3] + 8 + i * 16, at[3] + 18 + i * 16) } as CSSProperties}>{x}</span></span>)}</div>
    <div className="num" style={{ left: 0, right: 0, top: 1040, textAlign: "center", fontSize: 260, color: "#4068a8", opacity: up }}>{n} ms</div>
    <div className="note" style={{ top: 1310, opacity: ramp(f, at[4] + 20, at[4] + 30) }}>Del comando a la ventana. Mediana de 20 aperturas,<br />2 núcleos y OpenGL por software.</div>
    <Sound at={at[1]} file="tap" /><Sound at={at[2] + 6} file="tap" /><Sound at={at[4] + 22} file="done" volume={0.3} />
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

/* 8. Where it works, and then the real page. */
const End = ({ f, at }: Part) => {
  const url = "cliphistory.noelnovo.dev", go = at[2] - 4, open = ramp(f, go + 34, go + 58), typed = Math.floor(ramp(f, go + 4, go + 32, Easing.linear) * url.length)
  return <AbsoluteFill>
    <div style={{ opacity: 1 - ramp(f, go - 8, go) }}><div className="sun" style={{ backgroundImage: `url(${staticFile("sunrise.png")})` }} /><div className="head" style={{ top: 330, ...rise(f, 0) }}>Dónde funciona</div>
      {[["Sway y similares", "sí", 6], ["X11", "sí", 40], ["GNOME en Wayland", "aún no", at[1] + 4]].map(([a, b, n], i) => <div key={a} className="row" style={{ top: 560 + i * 130, ...rise(f, n as number, 40) }}><span>{a}</span><span>{b}</span></div>)}</div>
    {f >= go && <><div className="address" style={rise(f, go)}>{url.slice(0, typed)}<i style={{ opacity: f < go + 40 ? 1 : 0 }} /></div>
      <div className="page" style={{ transform: `translateY(${(1 - open) * 1500}px)` }}><Img src={staticFile("site.jpg")} style={{ transform: `translateY(${-ramp(f, go + 80, go + 210, soft) * 1240}px)` }} /></div></>}
    {[0, 6, 12, 18, 24].map((n) => <Sound key={n} at={go + 5 + n} file="key" volume={0.3} />)}<Sound at={go + 32} file="swoosh" volume={0.3} />
  </AbsoluteFill>
}

const SCENES: Record<Scene, (p: Part) => ReactNode> = { win: Win, stack: Stack, linux: Linux, sleep: Sleep, fast: Fast, text: Text, image: Picture, end: End }
function Play({ plan }: { plan: (typeof PLAN)[number] }) {
  const f = useCurrentFrame(), View = SCENES[plan.name], i = plan.at.filter((a) => f >= a).length - 1
  const dark = !["win", "stack", "fast"].includes(plan.name)
  return <AbsoluteFill className="reel">{View({ f, at: plan.at })}<div className="sub" style={{ color: dark ? "#fff" : "#17202b", opacity: ramp(f, plan.at[i], plan.at[i] + 4) }}>{plan.lines[i].t}</div></AbsoluteFill>
}
export const Reel = () => <AbsoluteFill className="reel">
  {PLAN.map((p, i) => <Sequence key={p.name} from={p.from} durationInFrames={(PLAN[i + 1]?.from ?? LENGTH) - p.from}><Play plan={p} /></Sequence>)}
  <Audio src={staticFile("audio/music-623.mp3")} loop volume={(n) => (VOICE ? 0.14 : 0.55) * interpolate(n, [0, 10, LENGTH - 45, LENGTH - 2], [0, 1, 1, 0], clamp)} />
  {VOICE && <Audio src={staticFile("voice.wav")} />}
</AbsoluteFill>
