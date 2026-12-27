import type { ReactNode } from "react"
import { AbsoluteFill, Audio, Freeze, Img, OffthreadVideo, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion"
import "./reel.css"

const wait = delayRender("fonts")
new FontFace("Departure Mono", `url(${staticFile("departure-mono-latin-400-normal.woff2")})`).load().then((f) => { (document.fonts as unknown as Set<FontFace>).add(f); continueRender(wait) })

/* Everything is cut on the beats of a 128 BPM song. The drop is on beat 16. */
const b = (beat: number) => Math.round(beat * 28.125)
export const LENGTH = b(64)
const WORDS = {
  en: { what: "clipboard\nhistory\nfor Linux", search: "type.\nfind.", images: "images\ntoo", event: "event-\ndriven", poll: "no\npolling", cpu: "0% CPU\nwhen idle", part: "swap\nany part", language: "in any\nlanguage", free: "free. MIT." },
  es: { what: "historial\nde copias\npara Linux", search: "escribe.\nencuentra.", images: "también\nimágenes", event: "por\neventos", poll: "sin\nsondeos", cpu: "0% CPU\nen reposo", part: "cambia\nuna parte", language: "en tu\nlenguaje", free: "gratis. MIT." },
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
const Picker = ({ file, from, z = 1, x = 0, hit }: { file: string; from: number; z?: number; x?: number; hit?: boolean }) => { const f = useCurrentFrame(), s = 0.874 * z * (hit ? 1 + 0.06 * Math.exp(-f / 2.6) : 1)
  return <AbsoluteFill style={{ background: "#1b1b1b" }}><div style={{ position: "absolute", left: 0, top: 130, width: 1080, height: z > 1 ? 800 : 1040, overflow: "hidden" }}><Freeze frame={from}><OffthreadVideo src={staticFile(`take/${file}.mp4`)} muted style={{ position: "absolute", width: 1440 * s, height: 1400 * s, left: -(96 + x) * s, top: -97 * s }} /></Freeze></div></AbsoluteFill> }
const Cut = ({ from, to, children }: { from: number; to: number; children: ReactNode }) => <Sequence from={b(from)} durationInFrames={b(to) - b(from)}>{children}</Sequence>
const Word = ({ children, size = 190 }: { children: string; size?: number }) => <div className="word" style={{ fontSize: size }}>{children}</div>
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

/* Four programs on one screen, one more with each beat. The song is silent here. */
const Wall = () => <>{["term", "code", "writer", "calc"].map((id, i) => <Cut key={id} from={12 + i} to={15.75}><div style={{ position: "absolute", left: (i % 2) * 540, top: i > 1 ? 960 : 0, width: 1080, height: 1920, transform: "scale(.5)", transformOrigin: "0 0", clipPath: "inset(0)" }}><Shot {...PASTE[id].done} from={PASTE[id].done.from + 10} still hit /></div></Cut>)}
  {[12, 13, 14, 15].map((x) => <Sound key={x} at={x} file="tap" volume={0.7} />)}</>

/* The name as a history list. The selection stops on the middle row. */
const Name = () => { const f = useCurrentFrame(), on = Math.min(5, Math.floor(f / (28.125 / 4))); return <AbsoluteFill>{Array.from({ length: 10 }, (_, i) => <div key={i} className={i === on ? "row on" : "row"} style={{ top: i * 192 }}>cliphistory</div>)}</AbsoluteFill> }
const Full = ({ children, size, bg, ink }: { children: string; size: number; bg: string; ink: string }) => <AbsoluteFill style={{ background: bg }}><div className="big" style={{ fontSize: size, color: ink, left: 48, top: Y, transform: "translateY(-50%)" }}>{children}</div></AbsoluteFill>
const SYSTEMS: [string, number, string, string][] = [["Wayland", 224, "#6ee7c8", "#0e171c"], ["X11", 540, "#0e171c", "#6ee7c8"], ["GNOME", 326, "#4169ad", "#fff"], ["KDE", 540, "#0e171c", "#fff"], ["Sway", 400, "#6ee7c8", "#0e171c"], ["Hyprland", 196, "#0e171c", "#6ee7c8"]]

const Page = () => { const f = useCurrentFrame(), stops = [0, 0, 1220, 4320, 6780, 7890], i = Math.min(5, Math.floor(f / 28.125)), t = Math.min(1, (f - b(i)) / 11), ease = 1 - (1 - t) ** 4, from = stops[Math.max(0, i - 1)]
  return <Img src={staticFile("site.jpg")} style={{ position: "absolute", width: 1080, top: -(from + (stops[i] - from) * ease) }} /> }

export function Reel({ lang }: { lang: Lang }) {
  const w = WORDS[lang], log = { file: "f3", still: true, wide: true, at: [720, 560] as [number, number], z: 0.75, bg: TERM }
  return <AbsoluteFill className="reel">
    <Paste id="term" from={0} hit={1} to={2} /><Paste id="code" from={2} hit={3} to={4} /><Paste id="writer" from={4} hit={5} to={6} /><Paste id="calc" from={6} hit={7} to={8} /><Paste id="web" from={8} hit={9} to={10} />
    <Paste id="ssh" from={10} hit={10} to={10.5} /><Paste id="code" from={10.5} hit={10.5} to={11} /><Paste id="writer" from={11} hit={11} to={11.5} /><Paste id="url" from={11.5} hit={11.5} to={12} />
    <Wall />
    <Cut from={16} to={18}><Name /></Cut><Cut from={18} to={20}><Full size={lang === "en" ? 176 : 158} bg="#4169ad" ink="#fff">{w.what}</Full></Cut>
    {([[20, 150], [21, 192], [21.5, 195], [22, 215]] as const).map(([x, from], i, all) => <Cut key={x} from={x} to={all[i + 1]?.[0] ?? 23}><Picker file="f1" from={from} /></Cut>)}
    <Cut from={23} to={24.5}><Picker file="f1" from={215} z={1.5} hit /></Cut><Cut from={24.5} to={26}><Shot {...PASTE.ssh.done} at={[520, 0]} hit /></Cut><Cut from={20} to={26}><Word size={lang === "en" ? 260 : 160}>{w.search}</Word></Cut>
    {([[26, 215], [27, 262], [27.5, 284], [28, 296], [28.5, 312]] as const).map(([x, from], i, all) => <Cut key={x} from={x} to={all[i + 1]?.[0] ?? 29}><Picker file="f2" from={from} /></Cut>)}
    <Cut from={29} to={30.5}><Shot {...PASTE.writer.done} at={[540, 900]} z={1.1} hit /></Cut><Cut from={30.5} to={32}><Shot {...PASTE.writer.done} from={530} still at={[690, 960]} z={1.75} hit /></Cut><Cut from={26} to={32}><Word size={lang === "en" ? 262 : 200}>{w.images}</Word></Cut>
    {([[32, 142], [33, 160], [34, 212], [35, 260], [36, 304], [37, 358]] as const).map(([x, from], i, all) => <Cut key={x} from={x} to={all[i + 1]?.[0] ?? 38}><Shot {...log} from={from} /></Cut>)}
    <Cut from={32} to={38}><Word size={lang === "en" ? 250 : 220}>{w.event}</Word></Cut><Cut from={38} to={40}><Full size={lang === "en" ? 226 : 220} bg="#6ee7c8" ink="#0e171c">{w.poll}</Full></Cut>
    <Cut from={40} to={42}><Shot file="f4" wide from={118} at={[720, 200]} z={0.78} bg={TERM} /></Cut><Cut from={42} to={44}><Shot file="f4" still wide from={200} at={[375, 200]} z={2.05} hit bg={TERM} /></Cut><Cut from={40} to={44}><Word size={176}>{w.cpu}</Word></Cut>
    <Cut from={44} to={46}><Shot file="f5" still wide from={30} at={[720, 900]} z={0.75} bg="#1f1f1f" /><Word size={lang === "en" ? 200 : 180}>{w.part}</Word></Cut><Cut from={46} to={48}><Shot file="f5" still wide from={30} at={[568, 1000]} z={0.95} hit bg="#1f1f1f" /><Word size={200}>{w.language}</Word></Cut>
    {SYSTEMS.map(([name, size, bg, ink], i) => <Cut key={name} from={48 + i} to={49 + i}><Full {...{ size, bg, ink }}>{name}</Full></Cut>)}
    <Cut from={54} to={60}><Page /></Cut>
    <Cut from={60} to={64}><Img src={staticFile("site.jpg")} style={{ position: "absolute", width: 1080, top: 505 }} /><div className="url" style={{ fontSize: 124 }}>{"cliphistory\n.noelnovo.dev"}</div></Cut><Cut from={62} to={64}><Img src={staticFile("site.jpg")} style={{ position: "absolute", width: 1080, top: 635 }} /><div className="url" style={{ fontSize: 124, height: 690 }}>{`cliphistory\n.noelnovo.dev\n\n`}<span style={{ position: "absolute", left: 48, top: 510 }}>{w.free}</span></div></Cut>
    {[0, 2, 4, 6, 8, 21, 21.5, 22, 27, 27.5, 28, 28.5].map((x) => <Sound key={x} at={x} file="key" volume={0.4} />)}{[23, 24.5, 29, 30.5, 33, 34, 35, 36, 37, 42].map((x) => <Sound key={x} at={x} file="tap" volume={0.45} />)}
  </AbsoluteFill>
}
