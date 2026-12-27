import type { CSSProperties, ReactNode } from "react"
import { AbsoluteFill, Audio, Easing, Freeze, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame } from "remotion"
import "./reel.css"
import { VOICE, WORDS, plan, type Lang, type Plan, type Scene } from "./script"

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
const Sound = ({ at, file, volume = 0.4 }: { at: number; file: string; volume?: number }) => <Sequence from={Math.max(0, at)} layout="none"><Audio src={staticFile(`audio/${file}.mp3`)} volume={volume} /></Sequence>
const Typed = ({ f, at, text, speed = 1.1 }: { f: number; at: number; text: string; speed?: number }) => <>{text.slice(0, Math.max(0, Math.floor((f - at) * speed)))}</>
function Keys({ f, at, names, y, small }: { f: number; at: number; names: string[]; y: number; small?: boolean }) {
  return <div className={small ? "keys small" : "keys"} style={{ top: y, ...(small ? { opacity: ramp(f, at - 8, at - 3) * (1 - ramp(f, at + 24, at + 32)) } : {}) }}>{names.map((k, i) => { const d = press(f, at + i * 3); return <kbd key={k} style={{ transform: `translateY(${d * 12}px)`, boxShadow: `0 ${16 - d * 12}px 0 #9aa8bf` }}>{k}</kbd> })}</div>
}

/* A recording at its real speed: a window of it, with the name of the program on top. */
const Film = ({ f, file, play, from = 0, name, top, height, size, zoom, x = 0, y = 0 }: { f: number; file: string; play: number; from?: number; name: string; top: number; height: number; size: [number, number]; zoom: number; x?: number; y?: number }) => <>
  <div className="film" style={{ top, height, left: (1080 - Math.min(size[0] * zoom, 1000)) / 2, width: Math.min(size[0] * zoom, 1000) }}><Freeze frame={Math.max(0, Math.round(from * 30 + Math.max(0, f - play)))}><OffthreadVideo src={staticFile(file)} muted style={{ position: "absolute", width: size[0] * zoom, height: size[1] * zoom, left: -x * zoom, top: -y * zoom }} /></Freeze></div>
  <div className="name" style={{ top: top - 62 }}>{name}</div></>
const CLONE = "Windows 11 Clipboard History For Linux"

/* 1. The arrow is held down for 2.7 seconds in a list of 500. */
const Nav = ({ f, w }: Part) => {
  const play = 0, down = f >= 15 && f < 96
  return <AbsoluteFill><Film f={f} play={play} file="nav-clone.mp4" name={CLONE} top={180} height={520} size={[360, 480]} zoom={1.5} y={120} />
    <Film f={f} play={play} file="nav-ours.mp4" name="cliphistory" top={772} height={520} size={[560, 520]} zoom={1.45} y={4} />
    <div className="keys small" style={{ top: 1312 }}><kbd style={down ? { transform: "translateY(8px)", boxShadow: "0 4px 0 #9aa8bf" } : { background: "#22333b", color: "#a7bfc7", boxShadow: "0 12px 0 #14212a" }}>↓</kbd></div>
    <div className="note" style={{ top: 1404 }}>{w.filmed}</div><Sound at={13} file="key" /><Sound at={96} file="tap" volume={0.3} /></AbsoluteFill>
}

/* 2. Two 4K screenshots, one after the other. */
const Picks = ({ f, w }: Part) => {
  const s = (t: number) => Math.round(t * 30)
  return <AbsoluteFill><Film f={f} play={0} file="img-clone.mp4" name={CLONE} top={190} height={500} size={[1200, 760]} zoom={0.8333} y={22} />
    <Film f={f} play={0} file="img-ours.mp4" name="cliphistory" top={780} height={500} size={[1200, 760]} zoom={0.8333} y={22} />
    <Keys f={f} at={s(0.5)} names={["Super", "V"]} y={1302} small /><Keys f={f} at={s(3.32)} names={["Enter"]} y={1302} small /><Keys f={f} at={s(5.54)} names={["Super", "V"]} y={1302} small /><Keys f={f} at={s(8.97)} names={["Enter"]} y={1302} small />
    <div className="note" style={{ top: 1404 }}>{w.filmed}</div>
    {[0.5, 0.6, 2.7, 3.32, 5.54, 5.64, 7.74, 8.36, 8.97].map((t) => <Sound key={t} at={s(t) - 2} file="key" />)}<Sound at={s(9.2)} file="done" volume={0.3} /></AbsoluteFill>
}

/* 3. What each one does inside. */
const Why = ({ f, at, w }: Part) => {
  const col = (x: number, y: number, name: string, small: string, cls: string, a: number) => <div className={`box ${cls}`} style={{ left: x, width: 455, top: y, height: 200, padding: "0 20px", display: "grid", placeContent: "center", textAlign: "center", ...rise(f, a, 40) }}><b style={{ fontSize: 46 }}>{name}</b><span style={{ fontSize: 32 }}>{small}</span></div>
  const name = (x: number, t: string) => <div className="at" style={{ left: x, top: 330, width: 455, textAlign: "center", fontWeight: 700, fontSize: 46 }}>{t}</div>
  const ours = at[3] + 4
  return <AbsoluteFill>{name(70, w.or.includes(" o ") ? "El clon" : "The clone")}{name(555, "cliphistory")}
    {col(70, 440, "WebKit", w.web, "dark", at[0] + 8)}{col(70, 670, "React", w.rows, "dark", at[1] + 8)}{col(70, 900, "500 ms", w.often, "dark", at[2] + 8)}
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

const SCENES: Record<Scene, (p: Part) => ReactNode> = { nav: Nav, picks: Picks, why: Why, sleep: Sleep, text: Text, end: End }
function Play({ part, lang }: { part: Plan; lang: Lang }) {
  const f = useCurrentFrame(), View = SCENES[part.name], i = Math.max(0, part.at.filter((a) => f >= a).length - 1)
  return <AbsoluteFill className="reel">{View({ f, at: part.at, w: WORDS[lang] })}<div className="sub" style={{ opacity: ramp(f, part.at[i], part.at[i] + 4) }}>{part.lines[i].t}</div></AbsoluteFill>
}
export type Props = { lang: Lang; music: string }
export const Reel = ({ lang, music }: Props) => {
  const { all, length } = plan(lang), voice = VOICE.includes(lang)
  return <AbsoluteFill className="reel">
    {all.map((p, i) => <Sequence key={p.name} from={p.from} durationInFrames={(all[i + 1]?.from ?? length) - p.from}><Play part={p} lang={lang} /></Sequence>)}
    <Audio src={staticFile(`audio/${music}.mp3`)} loop volume={(n) => (voice ? 0.14 : 0.5) * interpolate(n, [0, 10, length - 45, length - 2], [0, 1, 1, 0], clamp)} />
    {voice && <Audio src={staticFile(`voice-${lang}.wav`)} />}
  </AbsoluteFill>
}
