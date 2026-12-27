import type { CSSProperties, ReactNode } from "react"
import { AbsoluteFill, Audio, Easing, Freeze, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame } from "remotion"
import "./reel.css"
import { BREATH, CUTS, WORDS, plan, type Lang, type Plan, type Scene } from "./script"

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

type Part = { f: number; at: number[]; w: (typeof WORDS)["es"] }
const Sound = ({ at, file, volume = 0.25 }: { at: number; file: string; volume?: number }) => <Sequence from={Math.max(0, at)} layout="none"><Audio src={staticFile(`audio/${file}.mp3`)} volume={volume} /></Sequence>
const Typed = ({ f, at, text, speed = 1.1 }: { f: number; at: number; text: string; speed?: number }) => <>{text.slice(0, Math.max(0, Math.floor((f - at) * speed)))}</>
function Keys({ f, at, names, y, small }: { f: number; at: number; names: string[]; y: number; small?: boolean }) {
  return <div className={small ? "keys small" : "keys"} style={{ top: y, ...(small ? { opacity: ramp(f, at - 8, at - 3) * (1 - ramp(f, at + 24, at + 32)) } : {}) }}>{names.map((k, i) => { const d = press(f, at + i * 3); return <kbd key={k} style={{ transform: `translateY(${d * 12}px)`, boxShadow: `0 ${16 - d * 12}px 0 #9aa8bf` }}>{k}</kbd> })}</div>
}

/* One program: its name and colour never change, and its stopwatch runs with the film. A time without an end never stops. */
type Time = { from: number; to?: number; doing: string; done: string }
function Program({ f, file, clone, top, size, zoom, y = 0, times, w }: { f: number; file: string; clone?: boolean; top: number; size: [number, number]; zoom: number; y?: number; times: Time[]; w: Part["w"] }) {
  const t = times.filter((x) => f >= x.from).pop(), stopped = !!t?.to && f >= t.to, sec = t ? ((stopped ? t.to! : f) - t.from) / 30 : 0
  return <div className={clone ? "prog clone" : "prog"} style={{ top }}>
    <div className="who"><b>{clone ? w.clone : w.ours}</b>{clone ? <small>Windows 11 Clipboard<br />History For Linux 0.7.1</small> : <em>{w.mine}</em>}
      {t && <span className={stopped ? "time done" : "time"}><strong>{sec.toFixed(1).replace(".", w.comma)} s</strong>{stopped ? t.done : t.doing}</span>}</div>
    <div className="film"><Freeze frame={Math.max(0, f)}><OffthreadVideo src={staticFile(file)} muted style={{ position: "absolute", width: size[0] * zoom, height: size[1] * zoom, left: (994 - size[0] * zoom) / 2, top: -y * zoom }} /></Freeze></div></div>
}
const Test = ({ n, title, note, children }: { n: number; title: string; note: string; children: ReactNode }) => <AbsoluteFill><div className="test"><i>{n}/3</i>{title}</div>{children}<div className="note" style={{ top: 1404 }}>{note}</div></AbsoluteFill>
const TOP = 190, LOW = 752

/* 1. The arrow is held down for 2.7 seconds in a list of 500. The stopwatch starts when it is released. */
const Nav = ({ f, w }: Part) => {
  const down = f >= 15 && f < 96, time = (to: number): Time[] => [{ from: 96, to, doing: w.stopping, done: w.stopped }]
  return <Test n={1} title={w.t1} note={w.n1}><Program f={f} w={w} clone top={TOP} file="nav-clone.mp4" size={[360, 480]} zoom={1.27} y={120} times={time(139)} />
    <Program f={f} w={w} top={LOW} file="nav-ours.mp4" size={[560, 520]} zoom={1.25} y={4} times={time(100)} />
    <div className="keys small" style={{ top: 1306 }}><kbd style={down ? { transform: "translateY(8px)", boxShadow: "0 4px 0 #9aa8bf" } : { background: "#22333b", color: "#a7bfc7", boxShadow: "0 12px 0 #14212a" }}>↓</kbd></div>
    <Sound at={13} file="key" /><Sound at={96} file="tap" volume={0.3} /></Test>
}
/* 2. From the launch to the list. Median of five starts: 0.17 and 1.72 seconds. */
const Boot = ({ f, w }: Part) => {
  const time = (to: number): Time[] => [{ from: 30, to, doing: w.starting, done: w.started }]
  return <Test n={2} title={w.t2} note={w.n2}><Program f={f} w={w} clone top={TOP} file="boot-clone.mp4" size={[700, 640]} zoom={0.85} y={20} times={time(82)} />
    <Program f={f} w={w} top={LOW} file="boot-ours.mp4" size={[700, 640]} zoom={0.85} y={60} times={time(35)} />
    <Sound at={29} file="key" /><Sound at={35} file="done" volume={0.25} /></Test>
}
/* 3. There is a 4K screenshot in the clipboard already. */
const Picks = ({ f, w }: Part) => {
  const s = (t: number) => Math.round(t * 30)
  return <Test n={3} title={w.t3} note={w.n3}><Program f={f} w={w} clone top={TOP} file="img-clone.mp4" size={[1200, 760]} zoom={0.8283} y={125} times={[{ from: s(0.54), to: s(2.57), doing: w.opening, done: w.opened }, { from: s(3.97), doing: w.pasting, done: w.never }]} />
    <Program f={f} w={w} top={LOW} file="img-ours.mp4" size={[1200, 760]} zoom={0.8283} y={125} times={[{ from: s(0.54), to: s(0.74), doing: w.opening, done: w.opened }, { from: s(3.97), to: s(4.08), doing: w.pasting, done: w.pasted }]} />
    <Keys f={f} at={s(0.54)} names={["Super", "V"]} y={1306} small /><Keys f={f} at={s(3.97)} names={["Enter"]} y={1306} small />
    {[0.54, 0.64, 2.74, 3.36, 3.97].map((t) => <Sound key={t} at={s(t) - 2} file="key" />)}<Sound at={s(4.2)} file="done" volume={0.25} /></Test>
}
const Score = ({ f, w }: Part) => {
  const s = (n: string) => n.replace(".", w.comma) + " s"
  return <AbsoluteFill><div className="test" style={{ top: 230 }}>{w.sum}</div><div className="score head-row"><span /><b>{w.ours}</b><b className="bad">{w.clone}</b></div>
    {[[w.s1, s("0.1"), s("1.4")], [w.s2, s("0.2"), s("1.7")], [w.s3, s("0.1"), w.none]].map(([what, ours, theirs], i) => <div key={what} className="score" style={{ top: 510 + i * 230, ...rise(f, 8 + i * 14, 40) }}><span>{what}</span><b>{ours}</b><b className="bad">{theirs}</b></div>)}
    <div className="note" style={{ top: 1404 }}>{w.filmed}</div>{[8, 22, 36].map((a) => <Sound key={a} at={a} file="tap" volume={0.3} />)}</AbsoluteFill>
}

/* What each one does inside. */
const Why = ({ f, at, w }: Part) => {
  const col = (x: number, y: number, name: string, small: string, cls: string, a: number) => <div className={`box ${cls}`} style={{ left: x, width: 455, top: y, height: 200, padding: "0 20px", display: "grid", placeContent: "center", textAlign: "center", ...rise(f, a, 40) }}><b style={{ fontSize: 46 }}>{name}</b><span style={{ fontSize: 32 }}>{small}</span></div>
  const name = (x: number, t: string, color: string) => <div className="at" style={{ left: x, top: 330, width: 455, textAlign: "center", fontWeight: 700, fontSize: 46, color }}>{t}</div>
  const ours = at[3] + 4
  return <AbsoluteFill>{name(70, w.clone, "#ff8fa3")}{name(555, w.ours, "#6ee7c8")}
    {col(70, 440, "WebKit", w.web, "bad", at[0] + 8)}{col(70, 670, "React", w.rows, "bad", at[1] + 8)}{col(70, 900, "500 ms", w.often, "bad", at[2] + 8)}
    {col(555, 440, "Rust", w.binary, "mint", ours)}{col(555, 670, "OpenGL", w.draws, "mint", ours + 12)}{col(555, 900, w.wait, w.waits, "mint", ours + 24)}
    <div className="note" style={{ top: 1200, opacity: ramp(f, 40, 52) }}>{w.source}</div>
    {[at[0] + 8, at[1] + 8, at[2] + 8, ours, ours + 12, ours + 24].map((a) => <Sound key={a} at={a} file="tap" volume={0.3} />)}</AbsoluteFill>
}

/* 4. The daemon sleeps until the compositor tells it that something was copied. */
const Sleep = ({ f, at, w }: Part) => {
  const go = at[1] + 14, save = go + 34, awake = f >= go + 16 && f < save + 40
  const down = (from: number) => ramp(f, from, from + 18, soft)
  const dot = (from: number, y: number, h: number) => f > from && f < from + 18 && <div className="at" style={{ left: 523, top: y + down(from) * h, width: 34, height: 34, borderRadius: 17, background: "#6ee7c8" }} />
  return <AbsoluteFill>
    <div className="box dark" style={{ left: 190, right: 190, top: 240, textAlign: "center" }}><b>Compositor</b>{f > go - 14 ? w.copied : w.or}</div>
    {[[418, 162], [830, 160]].map(([y, h]) => <div key={y} className="at" style={{ left: 537, top: y, width: 6, height: h, background: "#3b5560" }} />)}
    <div className={awake ? "box mint" : "box dark"} style={{ left: 190, right: 190, top: 580, height: 250, textAlign: "center" }}><b style={{ fontSize: 60, marginTop: 14 }}>cliphistory</b>{awake ? w.awake : <>{w.asleep}{["", ".", "..", "..."][Math.floor(f / 14) % 4]}</>}</div>
    {dot(go, 410, 150)}{dot(save, 830, 140)}
    <div className="box dark" style={{ left: 190, right: 190, top: 990, textAlign: "center" }}><b>SQLite</b>{f > save + 18 ? w.saved : w.history}</div>
    <div className="num" style={{ left: 90, top: 1235, fontSize: 121, color: "#6ee7c8", ...rise(f, at[2]) }}>8 MB</div><div className="num" style={{ left: 570, top: 1235, fontSize: 121, color: "#6ee7c8", ...rise(f, at[2] + 34) }}>0 CPU</div>
    <div className="note" style={{ top: 1378, opacity: ramp(f, at[2] + 10, at[2] + 20) }}>{w.measured}</div>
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
/* 6. Where it works, and then the real page. */
const End = ({ f, at, w }: Part) => {
  const url = "cliphistory.noelnovo.dev", go = at[2] - 4, open = ramp(f, go + 34, go + 58), typed = Math.floor(ramp(f, go + 4, go + 32, Easing.linear) * url.length)
  return <AbsoluteFill>
    <div style={{ opacity: 1 - ramp(f, go - 8, go) }}><div className="sun" style={{ backgroundImage: `url(${staticFile("moon.png")})` }} /><div className="head" style={{ top: 330, ...rise(f, 0) }}>{w.where}</div>
      {[["Sway, Hyprland", w.yes, 6], ["X11", w.yes, 24], ["GNOME", w.yes, at[1] + 2], ["KDE Plasma 6", w.yes, at[1] + 20]].map(([a, b, n], i) => <div key={a} className="row" style={{ top: 500 + i * 130, ...rise(f, n as number, 40) }}><span>{a}</span><span>{b}</span></div>)}</div>
    {f >= go && <><div className="address" style={rise(f, go)}>{url.slice(0, typed)}<i style={{ opacity: f < go + 40 ? 1 : 0 }} /></div>
      <div className="page" style={{ transform: `translateY(${(1 - open) * 1500}px)` }}><Img src={staticFile("site.jpg")} style={{ transform: `translateY(${-ramp(f, go + 80, go + 210, soft) * 1240}px)` }} /></div></>}
    {[0, 6, 12, 18, 24].map((n) => <Sound key={n} at={go + 5 + n} file="key" volume={0.3} />)}<Sound at={go + 32} file="swoosh" volume={0.3} />
  </AbsoluteFill>
}

const SCENES: Record<Scene, (p: Part) => ReactNode> = { nav: Nav, boot: Boot, picks: Picks, score: Score, why: Why, sleep: Sleep, text: Text, end: End }
function Play({ part, lang }: { part: Plan; lang: Lang }) {
  const f = useCurrentFrame(), View = SCENES[part.name], i = Math.max(0, part.at.filter((a) => f >= a).length - 1)
  return <AbsoluteFill className="reel">{View({ f, at: part.at, w: WORDS[lang] })}<div className="sub" style={{ opacity: ramp(f, part.at[i], part.at[i] + 4) }}>{part.lines[i].t}</div></AbsoluteFill>
}
/* The recorded voice: every cut of a line, one after the other. */
function Voice({ part, lang }: { part: Plan; lang: Lang }) {
  return <>{part.at.flatMap((start, i) => { let at = start; return (CUTS[lang]?.[`${part.name}:${i}`] ?? []).map(([a, b]) => {
    const from = at, long = Math.round((b - a) * 30); at += long + Math.round(BREATH * 30)
    return <Sequence key={a} from={part.from + from} durationInFrames={long} layout="none"><Audio src={staticFile(`voice-${lang}.wav`)} startFrom={Math.round(a * 30)} volume={(n) => interpolate(n, [0, 1, long - 2, long], [0, 1, 1, 0], clamp)} /></Sequence>
  }) })}</>
}
export type Props = { lang: Lang; music: string }
export const Reel = ({ lang, music }: Props) => {
  const { all, length } = plan(lang), voice = !!CUTS[lang]
  return <AbsoluteFill className="reel">
    {all.map((p, i) => <Sequence key={p.name} from={p.from} durationInFrames={(all[i + 1]?.from ?? length) - p.from}><Play part={p} lang={lang} /></Sequence>)}
    <Audio src={staticFile(`audio/${music}.mp3`)} loop volume={(n) => (voice ? 0.13 : 0.5) * interpolate(n, [0, 10, length - 45, length - 2], [0, 1, 1, 0], clamp)} />
    {voice && all.map((p) => <Voice key={p.name} part={p} lang={lang} />)}
  </AbsoluteFill>
}

/* The cut without a voice. Its grid is 120 beats a minute, so a beat is 15 frames and a bar is 60. Every scene starts on a bar,
   and OFFSET moves the recording so that its key falls on a beat. The music is added after the render. */
const BEAT: { name: Scene; long: number; offset: number; at: number[]; say: Record<Lang, [number, string][]> }[] = [
  { name: "nav", long: 180, offset: 6, at: [0], say: { en: [[0, "500 copies. Which one stops first?"], [90, "I let go of the arrow."], [133, "The clone stops now."]], es: [[0, "500 copias. ¿Cuál para antes?"], [90, "Suelto la flecha."], [133, "El clon para ahora."]] } },
  { name: "boot", long: 120, offset: 0, at: [0], say: { en: [[0, "Both start at the same time."], [82, "Now the clone is ready too."]], es: [[0, "Los arranco a la vez."], [82, "Ahora sí, el clon."]] } },
  { name: "picks", long: 180, offset: -1, at: [0], say: { en: [[0, "Paste a 4K screenshot."], [120, "Enter."], [150, "Only one of them pasted it."]], es: [[0, "Pego una captura 4K."], [120, "Enter."], [150, "Solo uno la ha pegado."]] } },
  { name: "score", long: 120, offset: 0, at: [0], say: { en: [[0, "Same machine, same keys."]], es: [[0, "Mismo equipo, mismas teclas."]] } },
  { name: "sleep", long: 120, offset: 0, at: [0, 16, 45], say: { en: [[0, "It sleeps until you copy."]], es: [[0, "Duerme hasta que copias."]] } },
  { name: "end", long: 300, offset: 0, at: [0, 24, 64], say: { en: [[0, "On your desktop too."], [60, "Free and open source."]], es: [[0, "También en tu escritorio."], [60, "Gratis y de código abierto."]] } },
]
export const BEAT_LENGTH = BEAT.reduce((n, b) => n + b.long, 0)
function Bar({ part, lang }: { part: (typeof BEAT)[number]; lang: Lang }) {
  const f = useCurrentFrame(), View = SCENES[part.name], [from, text] = part.say[lang].filter(([a]) => f >= a).pop()!
  const zoom = 1 + 0.06 * (1 - ramp(f, 0, 8)) + 0.012 * (1 - ramp(f % 15, 0, 9))
  return <AbsoluteFill className="reel"><AbsoluteFill style={{ transform: `scale(${zoom})` }}><Sequence from={-part.offset} layout="none"><Shifted view={View} at={part.at} lang={lang} /></Sequence></AbsoluteFill>
    <div className="sub" style={{ opacity: ramp(f, from, from + 3) }}>{text}</div></AbsoluteFill>
}
const Shifted = ({ view, at, lang }: { view: (p: Part) => ReactNode; at: number[]; lang: Lang }) => <>{view({ f: useCurrentFrame(), at, w: WORDS[lang] })}</>
export const Beat = ({ lang }: { lang: Lang }) => <AbsoluteFill className="reel">{BEAT.map((b, i) => <Sequence key={b.name} from={BEAT.slice(0, i).reduce((n, x) => n + x.long, 0)} durationInFrames={b.long}><Bar part={b} lang={lang} /></Sequence>)}</AbsoluteFill>
