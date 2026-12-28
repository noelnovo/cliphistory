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
  en: { rust: "built\nin Rust", fast: "fast", what: "fast\nclipboard\nhistory\nfor Linux", search: "type.\nfind.", images: "images\ntoo", event: "event-\ndriven", poll: "no\npolling", cpu: "0% CPU\nwhen idle", once: "no\nduplicates", saved: "from copy\nto SQLite", via: "paste via\n/dev/uinput", into: "into\nany app", on: "on any\nLinux", app: "your app", more: "Check\nit out" },
  es: { rust: "hecho\nen Rust", fast: "rápido", what: "historial\nde copias\nrápido\npara Linux", search: "escribe.\nencuentra.", images: "también\nimágenes", event: "por\neventos", poll: "sin\nsondeos", cpu: "0% CPU\nen reposo", once: "sin\nduplicados", saved: "de la copia\na SQLite", via: "pega por\n/dev/uinput", into: "en cualquier\nprograma", on: "en cualquier\nLinux", app: "el tuyo", more: "Check\nit out" },
}
type Lang = keyof typeof WORDS

/* TikTok and Instagram put their own interface over the video. All the text stays inside this part of the 1080 x 1920 frame,
   and leaves the right side free for the buttons. TikTok: 240 px at the top, 660 at the bottom. Meta: 14% and 35%. */
const SAFE = { left: 120, right: 900, top: 290, bottom: 1240 }
/* The largest size at which `text` fits, up to `max`. A letter is 0.62 em wide. */
const fit = (text: string, max: number) => Math.min(max, Math.floor((SAFE.right - SAFE.left) / (0.62 * Math.max(...text.split("\n").map((l) => l.length)))))

/* A real recording. The point `at` of the recording goes to the middle of the screen, and `z` is the zoom. */
type View = { at: [number, number]; z: number; bg?: string }
type Take = { file: string; from: number; still?: boolean; wide?: boolean } & View
const Y = 640
function Shot({ file, from, still, wide, at, z, bg, hit }: Take & { hit?: boolean }) {
  const f = useCurrentFrame(), w = wide ? 1440 : 1080, h = wide ? 1400 : 1920
  const s = z * (hit ? 1 + 0.09 * Math.exp(-f / 2.6) : 1) * (1 + f * 0.0005)
  const keep = (v: number, size: number, room: number) => (bg ? v : Math.min(0, Math.max(room - size * s, v)))
  const film = <OffthreadVideo src={staticFile(`take/${file}.mp4`)} startFrom={still ? 0 : from} muted style={{ position: "absolute", width: w * s, height: h * s, left: keep(540 - at[0] * s, w, 1080), top: keep(Y - at[1] * s, h, 1920) }} />
  return <AbsoluteFill style={{ background: bg, overflow: "hidden" }}>{still ? <Freeze frame={from}>{film}</Freeze> : film}</AbsoluteFill>
}
/* The picker alone, from edge to edge. */
const Picker = ({ file, from, z = 1, x = 0, hit, low }: { file: string; from: number; z?: number; x?: number; hit?: boolean; low?: boolean }) => { const f = useCurrentFrame(), s = 0.874 * z * (hit ? 1 + 0.06 * Math.exp(-f / 2.6) : 1)
  return <AbsoluteFill style={{ background: "#1b1b1b" }}><div style={{ position: "absolute", left: 0, top: low ? 680 : 230, width: 1080 * Math.min(1, z), height: low ? 1240 : 675, overflow: "hidden" }}><Freeze frame={from}><OffthreadVideo src={staticFile(`take/${file}.mp4`)} muted style={{ position: "absolute", width: 1440 * s, height: 1400 * s, left: -(96 + x) * s, top: -97 * s }} /></Freeze></div></AbsoluteFill> }
const Cut = ({ from, to, children }: { from: number; to: number; children: ReactNode }) => <Sequence from={b(from)} durationInFrames={b(to) - b(from)}>{children}</Sequence>
/* The captions take turns: one at the top, one at the bottom. */
const Word = ({ children, size = 180, up, ink }: { children: string; size?: number; up?: boolean; ink?: string }) => <div className="word" style={{ left: SAFE.left, ...(up ? { top: SAFE.top } : { bottom: 1920 - SAFE.bottom }), fontSize: fit(children, size), ...(ink && { color: ink, mixBlendMode: "normal" }) }}>{children}</div>
/* The recording ends above the caption, so that the caption has a plain background. */
const Above = ({ y, paper, children }: { y: number; paper: string; children: ReactNode }) => <AbsoluteFill style={{ background: paper }}><div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: y, overflow: "hidden" }}>{children}</div></AbsoluteFill>
const Sound = ({ at, file, volume = 0.5 }: { at: number; file: string; volume?: number }) => <Sequence from={b(at)} layout="none"><Audio src={staticFile(`audio/${file}.mp3`)} volume={volume} /></Sequence>

/* The picker before each paste, and the moment of the paste. */
const PICK: View = { at: [540, 853], z: 1 }
const TERM = "#0b1115"
const PASTE: Record<string, { name: string; paper: string; pick: Take; done: Take }> = {
  term: { name: "terminal", paper: TERM, pick: { file: "h2", from: 196, ...PICK }, done: { file: "h2", from: 227, at: [533, 62], z: 0.9, bg: TERM } },
  code: { name: "IDE", paper: "#1f1f1f", pick: { file: "h1", from: 262, ...PICK }, done: { file: "h1", from: 319, at: [500, 420], z: 1.08, bg: "#1f1f1f" } },
  writer: { name: "Writer", paper: "#fff", pick: { file: "h1", from: 457, ...PICK }, done: { file: "h1", from: 504, at: [540, 800], z: 1.06 } },
  calc: { name: "Calc", paper: "#fff", pick: { file: "h1", from: 640, ...PICK }, done: { file: "h1", from: 698, at: [420, 560], z: 1.75 } },
  web: { name: "browser", paper: "#f3f0fd", pick: { file: "h2", from: 345, ...PICK }, done: { file: "h2", from: 379, at: [420, 790], z: 1.3 } },
  ssh: { name: "terminal", paper: TERM, pick: { file: "h3", from: 140, ...PICK }, done: { file: "h3", from: 157, at: [600, 75], z: 0.8, bg: TERM } },
  url: { name: "browser", paper: "#f3f0fd", pick: { file: "h3", from: 446, ...PICK }, done: { file: "h3", from: 480, at: [420, 800], z: 1.3 } },
}
const Paste = ({ id, from, hit, to }: { id: string; from: number; hit: number; to: number }) => { const p = PASTE[id]; return <>
  {hit > from && <Cut from={from} to={hit}><Above y={1010} paper={p.paper}><Shot {...p.pick} /></Above><Word>Super+V</Word></Cut>}
  <Cut from={hit} to={to}><Above y={1010} paper={p.paper}><Shot {...p.done} hit /></Above><Word>{p.name}</Word></Cut><Sound at={hit} file="tap" /></> }

/* The Rust logo is by the Rust Foundation, CC-BY. It lands on the beat, and the next beat turns the colours around. */
const Rust = ({ word }: { word: string }) => { const f = useCurrentFrame(), light = f >= 28, hit = light ? f - 28 : f, s = 1 + (light ? 0.1 : 0.6) * Math.exp(-hit / 3) + f * 0.001, shake = Math.exp(-hit / 5) * 14 * Math.sin(hit * 2.1)
  return <AbsoluteFill style={{ background: light ? "#fff" : "#000" }}><Img src={staticFile("rust-logo-blk.svg")} style={{ position: "absolute", left: 145, top: 165, width: 790, height: 790, filter: light ? undefined : "invert(1)", transform: `translate(${shake}px, ${-shake}px) scale(${s})` }} /><Word>{word}</Word></AbsoluteFill> }

/* The name as a history list. The selection stops above the middle. */
const Name = () => { const f = useCurrentFrame(), on = Math.min(4, Math.floor(f / (28.125 / 4))); return <AbsoluteFill>{Array.from({ length: 10 }, (_, i) => <div key={i} className={i === on ? "row on" : "row"} style={{ top: i * 192 }}>cliphistory</div>)}</AbsoluteFill> }
const Full = ({ children, size = 420, bg, ink, mark }: { children: string; size?: number; bg: string; ink: string; mark?: string }) => <AbsoluteFill style={{ background: bg }}><div className="big" style={{ fontSize: fit(children, size), color: ink, left: SAFE.left, top: 750, transform: "translateY(-50%)" }}>{children.split("\n").map((line) => <div key={line}>{line === mark ? <mark>{line}</mark> : line}</div>)}</div></AbsoluteFill>
const SYSTEMS: [string, string, string][] = [["Wayland", "#6ee7c8", "#0e171c"], ["X11", "#0e171c", "#6ee7c8"], ["GNOME", "#4169ad", "#fff"], ["KDE", "#0e171c", "#fff"], ["Sway", "#6ee7c8", "#0e171c"], ["Hyprland", "#0e171c", "#6ee7c8"]]

/* Why the paste works everywhere: paster-uinput is a virtual keyboard inside the kernel, below the display server.
   These are the bytes that it writes: type, code and value of each input_event, with a sync event after each key. */
const PACKETS = ["01 00 2a 00 01 00 00 00", "01 00 6e 00 01 00 00 00", "01 00 6e 00 00 00 00 00", "01 00 2a 00 00 00 00 00"].flatMap((key) => [key, "00 00 00 00 00 00 00 00"])
const SLOT = 776, CELL = 60
const Uinput = ({ word }: { word: string }) => { const f = useCurrentFrame(), fall = 22, lands = PACKETS.map((_, i) => b(i / 2)), hit = Math.max(0, ...lands.map((at) => (f >= at ? Math.exp(-(f - at) / 5) : 0)))
  const wave = (x: number, y: number) => Math.min(1, lands.reduce((sum, at, i) => { const t = f - at; return t < 0 ? sum : sum + Math.exp(-(((Math.hypot(x, y) - t * 34) / 75) ** 2)) * Math.exp(-t / 34) * (i % 2 ? 0.45 : 1) }, 0))
  return <AbsoluteFill style={{ background: "#0e171c" }}>
    <div style={{ position: "absolute", left: 0, top: 530, width: 1080, height: SLOT - 530, overflow: "hidden" }}>{PACKETS.map((bytes, i) => { const t = (f - lands[i] + fall) / fall; return t > 0 && t < 1.25 && <div key={i} className="packet" style={{ top: -70 + t ** 2 * 316, color: i % 2 ? "#5d747e" : "#6ee7c8" }}>{bytes}</div> })}</div>
    {Array.from({ length: 20 * 18 }, (_, i) => { const x = i % 18, y = Math.floor(i / 18), w = wave((x - 8.5) * CELL, y * CELL); return <i key={i} style={{ position: "absolute", left: x * CELL + 3, top: SLOT + 18 + y * CELL + 3, width: CELL - 6, height: CELL - 6, background: `color-mix(in srgb, #6ee7c8 ${Math.round(w * 100)}%, #15262e)` }} /> })}
    <div style={{ position: "absolute", left: 0, right: 0, top: SLOT, height: 14, background: `color-mix(in srgb, #fff ${Math.round(hit * 100)}%, #6ee7c8)` }} />
    <div className="kernel" style={{ top: SLOT + 18 + 4 * CELL }}>Linux kernel</div><Word up>{word}</Word></AbsoluteFill> }
/* The real pastes again, side by side: one more program with each half beat, and the last place is free. `c` is the middle of the tile. */
const TILES: [string, [number, number], number][] = [["term", [300, 640], 0.8], ["code", [400, 760], 0.55], ["writer", [540, 640], 0.42], ["calc", [600, 640], 0.5], ["web", [400, 520], 0.62]]
const Tiles = ({ word, app }: { word: string; app: string }) => { const f = useCurrentFrame()
  return <AbsoluteFill style={{ background: "#0e171c" }}>{[...TILES, null].map((tile, i) => { const t = f - b(i / 2), pop = t < 0 ? 0 : Math.exp(-t / 4), name = tile ? PASTE[tile[0]].name : app
    return <div key={i} className="tile" style={{ left: 120 + (i % 2) * 398, top: 285 + Math.floor(i / 2) * 196, transform: `scale(${1 + pop * 0.12})`, zIndex: pop > 0.1 ? 1 : 0, background: tile || t < 0 ? "#15262e" : "#6ee7c8", color: tile || t < 0 ? "#5d747e" : "#0e171c" }}>
      {t >= 0 && tile ? <div style={{ position: "absolute", width: 1080, height: 1920, left: 191 - tile[1][0] * tile[2], top: 91 - tile[1][1] * tile[2], transform: `scale(${tile[2]})`, transformOrigin: "0 0" }}><Shot {...PASTE[tile[0]].done} from={PASTE[tile[0]].done.from + 14} still /></div> : name}
      <i style={{ opacity: pop }} /></div> })}<Word>{word}</Word></AbsoluteFill> }

/* The same text is copied again: its entry goes back to the top, and there is still only one. */
const ENTRIES = ["10.0.4.17", "cargo test", "git revert", "ssh -N -L 5432", "docs.rs/axum"], AGAIN = 3
const Once = ({ word }: { word: string }) => { const f = useCurrentFrame(), t = out(f, 24, 16)
  return <AbsoluteFill style={{ background: "#1b1b1b" }}>{ENTRIES.map((text, i) => { const same = i === AGAIN, y = same ? i * (1 - t) : i < AGAIN ? i + t : i; return <div key={i} className={same && f >= 10 ? "entry on" : "entry"} style={{ top: 600 + y * 130, zIndex: same ? 1 : 0, transform: same ? `scale(${1 + 0.05 * Math.sin(Math.PI * t)})` : undefined }}>{text}</div> })}<Word up>{word}</Word></AbsoluteFill> }
const out = (f: number, from: number, len: number) => { const t = Math.max(0, Math.min(1, (f - from) / len)); return 1 - (1 - t) ** 4 }
/* Measured: 5 ms from the copy to the entry in the database. One block for each millisecond. */
const Saved = ({ word }: { word: string }) => { const f = useCurrentFrame(), n = Math.min(5, 1 + Math.floor(f / 5)); return <AbsoluteFill style={{ background: "#4169ad" }}>
  <div className="big" style={{ left: SAFE.left, top: SAFE.top, fontSize: 310 }}>{n} ms</div><div className="ms">{[1, 2, 3, 4, 5].map((i) => <i key={i} style={{ background: i <= n ? "#fff" : "#345690" }} />)}</div>
  <div className="big" style={{ left: SAFE.left, top: 870, fontSize: fit(word, 150) }}>{word}</div></AbsoluteFill> }

/* The end slides in like a workspace. The address is pasted, and then it stays on the screen. */
const End = ({ more }: { more: string }) => { const f = useCurrentFrame(), open = out(f, 40, 26) * 450
  return <AbsoluteFill style={{ background: "#0e171c", transform: `translateY(${(1 - out(f, 0, 28)) * 1920}px)` }}><Img src={staticFile("site.jpg")} style={{ position: "absolute", width: 1080, top: 430 + open }} />
    <div className="end" style={{ height: open }}><b>{more}</b></div>
    <div className="bar"><div className="address"><svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#4b5b66" strokeWidth="2.4"><rect x="4" y="10.5" width="16" height="10" rx="1.5" /><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5" /></svg>{f >= 28 && "cliphistory.noelnovo.dev"}</div></div></AbsoluteFill> }

export function Reel({ lang }: { lang: Lang }) {
  const w = WORDS[lang], log = { file: "f3", still: true, wide: true, at: [757, 45] as [number, number], z: 0.66, bg: TERM }
  return <AbsoluteFill className="reel">
    <Paste id="term" from={0} hit={1} to={2} /><Paste id="code" from={2} hit={3} to={4} /><Paste id="writer" from={4} hit={5} to={6} /><Paste id="calc" from={6} hit={7} to={8} />
    <Paste id="ssh" from={8} hit={8} to={8.5} /><Paste id="code" from={8.5} hit={8.5} to={9} /><Paste id="web" from={9} hit={9} to={10} />
    <Cut from={10} to={13}><Rust word={w.rust} /></Cut>
    {[0, 2, 4, 6].map((x) => <Sound key={x} at={x} file="key" volume={0.4} />)}{[10, 11].map((x) => <Sound key={x} at={x} file="tap" volume={0.45} />)}
    <Sequence from={MOVE}>
    <Cut from={16} to={18}><Name /></Cut><Cut from={18} to={20}><Full bg="#4169ad" ink="#fff" mark={w.fast}>{w.what}</Full></Cut>
    {([[20, 150], [21, 192], [21.5, 195], [22, 215]] as const).map(([x, from], i, all) => <Cut key={x} from={x} to={all[i + 1]?.[0] ?? 23}><Picker low file="f1" from={from} /></Cut>)}
    <Cut from={23} to={24.5}><Picker low file="f1" from={215} z={1.5} hit /></Cut><Cut from={24.5} to={26}><Shot {...PASTE.ssh.done} at={[600, -125]} hit /></Cut><Cut from={20} to={26}><Word up>{w.search}</Word></Cut>
    {([[26, 215], [27, 262], [27.5, 284], [28, 296], [28.5, 312]] as const).map(([x, from], i, all) => <Cut key={x} from={x} to={all[i + 1]?.[0] ?? 29}><Picker file="f2" from={from} z={0.85} /></Cut>)}
    <Cut from={29} to={30.5}><Above y={920} paper="#fff"><Shot {...PASTE.writer.done} at={[540, 980]} z={1.1} hit /></Above></Cut><Cut from={30.5} to={32}><Above y={920} paper="#fff"><Shot {...PASTE.writer.done} from={530} still at={[690, 960]} z={1.75} hit /></Above></Cut><Cut from={26} to={32}><Word size={150}>{w.images}</Word></Cut>
    {([[32, 142], [33, 160], [34, 212], [35, 260], [36, 304], [37, 358]] as const).map(([x, from], i, all) => <Cut key={x} from={x} to={all[i + 1]?.[0] ?? 38}><Shot {...log} from={from} /></Cut>)}
    <Cut from={32} to={38}><Word up size={150}>{w.event}</Word></Cut><Cut from={38} to={40}><Full bg="#6ee7c8" ink="#0e171c">{w.poll}</Full></Cut>
    <Cut from={40} to={42}><Shot file="f4" wide from={118} at={[720, 200]} z={0.78} bg={TERM} /></Cut><Cut from={42} to={44}><Shot file="f4" still wide from={200} at={[300, 200]} z={1.6} hit bg={TERM} /></Cut><Cut from={40} to={44}><Word>{w.cpu}</Word></Cut>
    <Cut from={44} to={46}><Once word={w.once} /></Cut><Cut from={46} to={48}><Saved word={w.saved} /></Cut>
    {SYSTEMS.slice(0, 5).map(([name, bg, ink], i) => <Cut key={name} from={56 + i} to={57 + i}><Full {...{ bg, ink }}>{name}</Full><Word up size={120} ink={ink === "#6ee7c8" ? "#fff" : ink}>{w.on}</Word></Cut>)}
    <Cut from={48} to={52}><Uinput word={w.via} /></Cut><Cut from={52} to={56}><Tiles word={w.into} app={w.app} /></Cut>
    <Sequence from={b(61)}><Full {...{ bg: "#0e171c", ink: "#6ee7c8" }}>Hyprland</Full><Word up size={120}>{w.on}</Word><Sequence from={b(62) - b(61)}><End more={w.more} /></Sequence></Sequence>
    {[21, 21.5, 22, 27, 27.5, 28, 28.5, 48, 49, 50, 51, 52, 52.5, 53, 53.5, 54].map((x) => <Sound key={x} at={x} file="key" volume={0.4} />)}{[16, 23, 24.5, 29, 30.5, 45, 46, 33, 34, 35, 36, 37, 42, 54.5, 63].map((x) => <Sound key={x} at={x} file="tap" volume={0.45} />)}
    </Sequence>
  </AbsoluteFill>
}
