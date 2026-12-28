import type { ReactNode } from "react"
import { AbsoluteFill, Audio, Freeze, Img, OffthreadVideo, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion"
import "./reel.css"

const wait = delayRender("fonts")
Promise.all([["Departure Mono", "departure-mono-latin-400-normal", "400"], ["IBM Plex Sans", "ibm-plex-sans-latin-wght-normal", "100 700"]].map(([name, file, weight]) => new FontFace(name, `url(${staticFile(`${file}.woff2`)})`, { weight }).load()))
  .then((all) => { all.forEach((f) => (document.fonts as unknown as Set<FontFace>).add(f)); continueRender(wait) })

/* Everything is cut on the beats of a 128 BPM song. The intro is 13 beats long, and the drop comes right after it. */
const b = (beat: number) => Math.round(beat * 28.125)
/* The scenes after the intro count from beat 16, and move back to beat 13. */
const MOVE = b(13) - b(16)
export const LENGTH = b(74) + MOVE
const WORDS = {
  en: { rust: "built\nin Rust", fast: "fast", what: "fast\nclipboard\nhistory\nfor Linux", search: "type.\nfind.", images: "images\ntoo", event: "event-\ndriven", poll: "no\npolling", cpu: "0% CPU\nwhen idle", once: "no\nduplicates", saved: "from copy\nto SQLite", press: "it presses\nthe keys", kernel: "through\nthe kernel", app: "your app", more: "Check\nit out" },
  es: { rust: "hecho\nen Rust", fast: "rápido", what: "historial\nde copias\nrápido\npara Linux", search: "escribe.\nencuentra.", images: "también\nimágenes", event: "por\neventos", poll: "sin\nsondeos", cpu: "0% CPU\nen reposo", once: "sin\nduplicados", saved: "de la copia\na SQLite", press: "pulsa\nlas teclas", kernel: "a través\ndel kernel", app: "tu programa", more: "Check\nit out" },
}
type Lang = keyof typeof WORDS

/* A real recording. The point `at` of the recording goes to the middle of the screen, and `z` is the zoom. */
type View = { at: [number, number]; z: number; bg?: string }
type Take = { file: string; from: number; still?: boolean; wide?: boolean } & View
const Y = 820
function Shot({ file, from, still, wide, at, z, bg, hit }: Take & { hit?: boolean }) {
  const f = useCurrentFrame(), w = wide ? 1440 : 1080, h = wide ? 1400 : 1920
  const s = z * (hit ? 1 + 0.09 * Math.exp(-f / 2.6) : 1) * (1 + f * 0.0005)
  const keep = (v: number, size: number, room: number) => (bg ? v : Math.min(0, Math.max(room - size * s, v)))
  const film = <OffthreadVideo src={staticFile(`take/${file}.mp4`)} startFrom={still ? 0 : from} muted style={{ position: "absolute", width: w * s, height: h * s, left: keep(540 - at[0] * s, w, 1080), top: keep(Y - at[1] * s, h, 1920) }} />
  return <AbsoluteFill style={{ background: bg, overflow: "hidden" }}>{still ? <Freeze frame={from}>{film}</Freeze> : film}</AbsoluteFill>
}
/* The picker alone, from edge to edge. */
const Picker = ({ file, from, z = 1, x = 0, hit, low }: { file: string; from: number; z?: number; x?: number; hit?: boolean; low?: boolean }) => { const f = useCurrentFrame(), s = 0.874 * z * (hit ? 1 + 0.06 * Math.exp(-f / 2.6) : 1)
  return <AbsoluteFill style={{ background: "#1b1b1b" }}><div style={{ position: "absolute", left: 0, top: low ? 640 : 130, width: 1080, height: z > 1 ? 800 : 1040, overflow: "hidden" }}><Freeze frame={from}><OffthreadVideo src={staticFile(`take/${file}.mp4`)} muted style={{ position: "absolute", width: 1440 * s, height: 1400 * s, left: -(96 + x) * s, top: -97 * s }} /></Freeze></div></AbsoluteFill> }
const Cut = ({ from, to, children }: { from: number; to: number; children: ReactNode }) => <Sequence from={b(from)} durationInFrames={b(to) - b(from)}>{children}</Sequence>
/* The captions take turns: one at the top, one at the bottom. */
const Word = ({ children, size = 190, up }: { children: string; size?: number; up?: boolean }) => <div className={up ? "word up" : "word"} style={{ fontSize: size }}>{children}</div>
const Sound = ({ at, file, volume = 0.5 }: { at: number; file: string; volume?: number }) => <Sequence from={b(at)} layout="none"><Audio src={staticFile(`audio/${file}.mp3`)} volume={volume} /></Sequence>

/* The picker before each paste, and the moment of the paste. */
const PICK: View = { at: [540, 900], z: 1.12 }
const TERM = "#0b1115"
const PASTE: Record<string, { name: string; pick: Take; done: Take }> = {
  term: { name: "terminal", pick: { file: "h2", from: 196, ...PICK }, done: { file: "h2", from: 227, at: [462, 62], z: 1.17, bg: TERM } },
  code: { name: "IDE", pick: { file: "h1", from: 262, ...PICK }, done: { file: "h1", from: 319, at: [500, 420], z: 1.08, bg: "#1f1f1f" } },
  writer: { name: "Writer", pick: { file: "h1", from: 457, ...PICK }, done: { file: "h1", from: 504, at: [540, 800], z: 1.06 } },
  calc: { name: "Calc", pick: { file: "h1", from: 640, ...PICK }, done: { file: "h1", from: 698, at: [420, 560], z: 1.75 } },
  web: { name: "browser", pick: { file: "h2", from: 345, ...PICK }, done: { file: "h2", from: 379, at: [420, 790], z: 1.3 } },
  ssh: { name: "terminal", pick: { file: "h3", from: 140, ...PICK }, done: { file: "h3", from: 157, at: [520, 75], z: 1.02, bg: TERM } },
  url: { name: "browser", pick: { file: "h3", from: 446, ...PICK }, done: { file: "h3", from: 480, at: [420, 800], z: 1.3 } },
}
const Paste = ({ id, from, hit, to }: { id: string; from: number; hit: number; to: number }) => { const p = PASTE[id]; return <>
  {hit > from && <Cut from={from} to={hit}><Shot {...p.pick} /><Word>Super+V</Word></Cut>}
  <Cut from={hit} to={to}><Shot {...p.done} hit /><Word>{p.name}</Word></Cut><Sound at={hit} file="tap" /></> }

/* The Rust logo is by the Rust Foundation, CC-BY. It lands on the beat, and the next beat turns the colours around. */
const Rust = ({ word }: { word: string }) => { const f = useCurrentFrame(), light = f >= 28, hit = light ? f - 28 : f, s = 1 + (light ? 0.1 : 0.6) * Math.exp(-hit / 3) + f * 0.001, shake = Math.exp(-hit / 5) * 14 * Math.sin(hit * 2.1)
  return <AbsoluteFill style={{ background: light ? "#fff" : "#000" }}><Img src={staticFile("rust-logo-blk.svg")} style={{ position: "absolute", left: -120, top: -40, width: 1320, height: 1320, filter: light ? undefined : "invert(1)", transform: `translate(${shake}px, ${-shake}px) scale(${s})` }} /><Word size={230}>{word}</Word></AbsoluteFill> }

/* The name as a history list. The selection stops on the middle row. */
const Name = () => { const f = useCurrentFrame(), on = Math.min(5, Math.floor(f / (28.125 / 4))); return <AbsoluteFill>{Array.from({ length: 10 }, (_, i) => <div key={i} className={i === on ? "row on" : "row"} style={{ top: i * 192 }}>cliphistory</div>)}</AbsoluteFill> }
const Full = ({ children, size, bg, ink, mark }: { children: string; size: number; bg: string; ink: string; mark?: string }) => <AbsoluteFill style={{ background: bg }}><div className="big" style={{ fontSize: size, color: ink, left: 48, top: Y, transform: "translateY(-50%)" }}>{children.split("\n").map((line) => <div key={line}>{line === mark ? <mark>{line}</mark> : line}</div>)}</div></AbsoluteFill>
const SYSTEMS: [string, number, string, string][] = [["Wayland", 224, "#6ee7c8", "#0e171c"], ["X11", 540, "#0e171c", "#6ee7c8"], ["GNOME", 326, "#4169ad", "#fff"], ["KDE", 540, "#0e171c", "#fff"], ["Sway", 400, "#6ee7c8", "#0e171c"], ["Hyprland", 196, "#0e171c", "#6ee7c8"]]

/* Why the paste works everywhere: paster-uinput is a keyboard for the kernel, below the display server. These are its four events. */
const EVENTS = [["Shift", 1], ["Insert", 1], ["Insert", 0], ["Shift", 0]] as const
const Events = ({ word }: { word: string }) => { const f = useCurrentFrame(), n = Math.min(3, Math.floor(f / 28.125)), down = (key: string) => EVENTS.slice(0, n + 1).filter(([k]) => k === key).pop()?.[1] === 1
  return <AbsoluteFill style={{ background: "#0e171c" }}><div className="keys">{["Shift", "Insert"].map((k) => <div key={k} className={down(k) ? "key down" : "key"}>{k}</div>)}</div>
    <div className="events"><i>/dev/uinput</i>{EVENTS.slice(0, n + 1).map(([k, v], i) => <div key={i} className={i === n ? "now" : ""}>KEY_{k === "Shift" ? "LEFTSHIFT" : "INSERT"} {v}</div>)}</div><Word up size={150}>{word}</Word></AbsoluteFill> }
/* The key goes down one layer with each beat. */
const Layers = ({ word, app }: { word: string; app: string }) => { const f = useCurrentFrame(), rows = [["cliphistory"], ["Linux kernel"], ["Wayland", "X11", "TTY"], [app]]
  return <AbsoluteFill style={{ background: "#0e171c" }}>{rows.map((names, i) => { const t = Math.max(0, Math.min(1, (f - b(i)) / 9)), fill = 1 - (1 - t) ** 3; return <div key={i} className="layer" style={{ top: 130 + i * 285 }}>{names.map((name) => <div key={name} style={{ color: fill > 0.5 ? "#0e171c" : "#7f959e" }}><em style={{ height: `${fill * 100}%` }} /><span>{name}</span></div>)}</div> })}<Word size={150}>{word}</Word></AbsoluteFill> }

/* The same text is copied again: its entry goes back to the top, and there is still only one. */
const ENTRIES = ["10.0.4.17", "cargo test", "git revert", "ssh -N -L 5432", "docs.rs/axum"], AGAIN = 3
const Once = ({ word }: { word: string }) => { const f = useCurrentFrame(), t = out(f, 24, 16)
  return <AbsoluteFill style={{ background: "#1b1b1b" }}>{ENTRIES.map((text, i) => { const same = i === AGAIN, y = same ? i * (1 - t) : i < AGAIN ? i + t : i; return <div key={i} className={same && f >= 10 ? "entry on" : "entry"} style={{ top: 620 + y * 186, zIndex: same ? 1 : 0, transform: same ? `scale(${1 + 0.05 * Math.sin(Math.PI * t)})` : undefined }}>{text}</div> })}<Word up size={160}>{word}</Word></AbsoluteFill> }
const out = (f: number, from: number, len: number) => { const t = Math.max(0, Math.min(1, (f - from) / len)); return 1 - (1 - t) ** 4 }
/* Measured: 5 ms from the copy to the entry in the database. One block for each millisecond. */
const Saved = ({ word }: { word: string }) => { const f = useCurrentFrame(), n = Math.min(5, 1 + Math.floor(f / 5)); return <AbsoluteFill style={{ background: "#4169ad" }}>
  <div className="big" style={{ left: 36, top: 210, fontSize: 396 }}>{n} ms</div><div className="ms">{[1, 2, 3, 4, 5].map((i) => <i key={i} style={{ background: i <= n ? "#fff" : "#345690" }} />)}</div>
  <div className="big" style={{ left: 48, top: 1130, fontSize: 150 }}>{word}</div></AbsoluteFill> }

/* The end slides in like a workspace. The address is pasted, and then it stays on the screen. */
const End = ({ more }: { more: string }) => { const f = useCurrentFrame(), open = out(f, 40, 26) * 540
  return <AbsoluteFill style={{ background: "#0e171c", transform: `translateY(${(1 - out(f, 0, 28)) * 1920}px)` }}><Img src={staticFile("site.jpg")} style={{ position: "absolute", width: 1080, top: 330 + open }} />
    <div className="end" style={{ height: open }}><b>{more}</b></div>
    <div className="bar"><div className="address"><svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#4b5b66" strokeWidth="2.4"><rect x="4" y="10.5" width="16" height="10" rx="1.5" /><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5" /></svg>{f >= 28 && "cliphistory.noelnovo.dev"}</div></div></AbsoluteFill> }

export function Reel({ lang }: { lang: Lang }) {
  const w = WORDS[lang], log = { file: "f3", still: true, wide: true, at: [720, 190] as [number, number], z: 0.75, bg: TERM }
  return <AbsoluteFill className="reel">
    <Paste id="term" from={0} hit={1} to={2} /><Paste id="code" from={2} hit={3} to={4} /><Paste id="writer" from={4} hit={5} to={6} /><Paste id="calc" from={6} hit={7} to={8} />
    <Paste id="ssh" from={8} hit={8} to={8.5} /><Paste id="code" from={8.5} hit={8.5} to={9} /><Paste id="web" from={9} hit={9} to={10} />
    <Cut from={10} to={13}><Rust word={w.rust} /></Cut>
    {[0, 2, 4, 6].map((x) => <Sound key={x} at={x} file="key" volume={0.4} />)}{[10, 11].map((x) => <Sound key={x} at={x} file="tap" volume={0.45} />)}
    <Sequence from={MOVE}>
    <Cut from={16} to={18}><Name /></Cut><Cut from={18} to={20}><Full size={lang === "en" ? 176 : 158} bg="#4169ad" ink="#fff" mark={w.fast}>{w.what}</Full></Cut>
    {([[20, 150], [21, 192], [21.5, 195], [22, 215]] as const).map(([x, from], i, all) => <Cut key={x} from={x} to={all[i + 1]?.[0] ?? 23}><Picker low file="f1" from={from} /></Cut>)}
    <Cut from={23} to={24.5}><Picker low file="f1" from={215} z={1.5} hit /></Cut><Cut from={24.5} to={26}><Shot {...PASTE.ssh.done} at={[520, -200]} hit /></Cut><Cut from={20} to={26}><Word up size={lang === "en" ? 220 : 160}>{w.search}</Word></Cut>
    {([[26, 215], [27, 262], [27.5, 284], [28, 296], [28.5, 312]] as const).map(([x, from], i, all) => <Cut key={x} from={x} to={all[i + 1]?.[0] ?? 29}><Picker file="f2" from={from} /></Cut>)}
    <Cut from={29} to={30.5}><Shot {...PASTE.writer.done} at={[540, 900]} z={1.1} hit /></Cut><Cut from={30.5} to={32}><Shot {...PASTE.writer.done} from={530} still at={[690, 960]} z={1.75} hit /></Cut><Cut from={26} to={32}><Word size={lang === "en" ? 262 : 200}>{w.images}</Word></Cut>
    {([[32, 142], [33, 160], [34, 212], [35, 260], [36, 304], [37, 358]] as const).map(([x, from], i, all) => <Cut key={x} from={x} to={all[i + 1]?.[0] ?? 38}><Shot {...log} from={from} /></Cut>)}
    <Cut from={32} to={38}><Word up size={220}>{w.event}</Word></Cut><Cut from={38} to={40}><Full size={lang === "en" ? 226 : 220} bg="#6ee7c8" ink="#0e171c">{w.poll}</Full></Cut>
    <Cut from={40} to={42}><Shot file="f4" wide from={118} at={[720, 200]} z={0.78} bg={TERM} /></Cut><Cut from={42} to={44}><Shot file="f4" still wide from={200} at={[375, 200]} z={2.05} hit bg={TERM} /></Cut><Cut from={40} to={44}><Word size={176}>{w.cpu}</Word></Cut>
    <Cut from={44} to={46}><Once word={w.once} /></Cut><Cut from={46} to={48}><Saved word={w.saved} /></Cut>
    {SYSTEMS.slice(0, 5).map(([name, size, bg, ink], i) => <Cut key={name} from={56 + i} to={57 + i}><Full {...{ size, bg, ink }}>{name}</Full></Cut>)}
    <Cut from={48} to={52}><Events word={w.press} /></Cut><Cut from={52} to={56}><Layers word={w.kernel} app={w.app} /></Cut>
    <Sequence from={b(61)}><Full {...{ size: 196, bg: "#0e171c", ink: "#6ee7c8" }}>Hyprland</Full><Sequence from={b(62) - b(61)}><End more={w.more} /></Sequence></Sequence>
    {[21, 21.5, 22, 27, 27.5, 28, 28.5, 48, 49, 50, 51].map((x) => <Sound key={x} at={x} file="key" volume={0.4} />)}{[16, 23, 24.5, 29, 30.5, 45, 46, 33, 34, 35, 36, 37, 42, 55, 63].map((x) => <Sound key={x} at={x} file="tap" volume={0.45} />)}
    </Sequence>
  </AbsoluteFill>
}
