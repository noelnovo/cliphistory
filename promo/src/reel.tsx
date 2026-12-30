import type { ReactNode } from "react"
import { AbsoluteFill, Audio, Freeze, Img, OffthreadVideo, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion"
import "./reel.css"

const wait = delayRender("fonts")
Promise.all([["Departure Mono", "departure-mono-latin-400-normal", "400"], ["IBM Plex Sans", "ibm-plex-sans-latin-wght-normal", "100 700"], ["JetBrains Mono", "jetbrains-mono-latin-wght-normal", "100 800"]].map(([name, file, weight]) => new FontFace(name, `url(${staticFile(`${file}.woff2`)})`, { weight }).load()))
  .then((all) => { all.forEach((f) => (document.fonts as unknown as Set<FontFace>).add(f)); continueRender(wait) })

/* Everything is cut on the beats of a 128 BPM song. The intro is 13 beats long, and the drop comes right after it. */
const b = (beat: number) => Math.round(beat * 28.125)
/* The scenes after the intro count from beat 16, and move back to beat 13. The ones after the two desktops move 8 beats on. */
const MOVE = b(13) - b(16), LATER = b(8)
export const LENGTH = b(78) + MOVE
const WORDS = {
  en: { rust: "built\nin Rust", fast: "fast", what: "fast\nclipboard\nhistory\nfor Linux", search: "type. find.", images: "images too", list: "clipboard history", event: "event-\ndriven", poll: "no\npolling", cpu: "0% CPU\nwhen idle", once: "no\nduplicates", saved: "from copy\nto SQLite", via: "paste via\n/dev/uinput", into: "into\nany app", on: "on any\nLinux", app: "your app" },
  es: { rust: "hecho\nen Rust", fast: "rápido", what: "historial\nde copias\nrápido\npara Linux", search: "escribe. encuentra.", images: "también imágenes", list: "historial de copias", event: "por\neventos", poll: "sin\nsondeos", cpu: "0% CPU\nen reposo", once: "sin\nduplicados", saved: "de la copia\na SQLite", via: "pega por\n/dev/uinput", into: "en cualquier\nprograma", on: "en cualquier\nLinux", app: "el tuyo" },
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

/* A program on the desktop, and the history that opens on top of it. The program keeps its line with the cursor above the history,
   so both can be read at the size of a phone. The history is the real recording, and so is Writer.
   Beats: 0 the program, 2 Super+V, then `steps` in the history, 6.5 Enter, 7 the paste. */
const OPEN = 2, ENTER = 6.5, LAND = 7, WIN = { left: 40, top: 430, width: 1000, bar: 60 }
const Crop = ({ file, frame, s, x, y, w, h, size }: { file: string; frame: number; s: number; x: number; y: number; w: number; h: number; size: [number, number] }) =>
  <div style={{ position: "relative", width: w * s, height: h * s, overflow: "hidden" }}><Freeze frame={frame}><OffthreadVideo src={staticFile(`take/${file}.mp4`)} muted style={{ position: "absolute", left: -x * s, top: -y * s, width: size[0] * s, height: size[1] * s }} /></Freeze></div>
const mix = (from: number, to: number, t: number) => from + (to - from) * t
type Box = { left: number; top: number; width: number }
function Desk({ title, paper, app, list, file, steps, word, y, fly, row, land }: { title: string; paper: string; app: (pasted: boolean) => ReactNode; list: string; file: string; steps: [number, number][]; word: string; y: number; fly: ReactNode; row: Box; land: Box }) {
  const f = useCurrentFrame(), at = b(OPEN), enter = b(ENTER), pasted = f >= b(LAND)
  const open = out(f, at, 12) * (1 - out(f, enter + 3, 9)), keys = out(f, b(1), 8) * (1 - out(f, at + 4, 6)), press = f >= at - 3 && f < at + 4 ? 1 : 0
  const go = Math.max(0, Math.min(1, (f - enter) / (b(LAND) - enter))), t = go * go * (3 - 2 * go)
  const w = 840, s = w / 1236, frame = [...steps].reverse().find(([beat]) => f >= b(beat))?.[1] ?? steps[0][1]
  return <AbsoluteFill style={{ background: "#22404b" }}>
    <div className="win" style={{ left: WIN.left, top: WIN.top, width: WIN.width, height: 1320, background: paper }}><div className="title">{title}</div>{app(pasted)}<i style={{ opacity: open * 0.38 }} /></div>
    <div className="keys" style={{ opacity: keys, top: y + 90, transform: `translateY(${(1 - keys) * 24}px)` }}>{["Super", "V"].map((k) => <kbd key={k} style={{ transform: `translateY(${press * 12}px)`, boxShadow: `0 ${14 - press * 12}px 0 #0a1216` }}>{k}</kbd>)}</div>
    {open > 0.01 && <div className="win list" style={{ left: 60, top: y, width: w, height: 60 + 1213 * s, opacity: Math.min(1, open * 1.5), transform: `translateY(${(1 - open) * 60}px) scale(${0.95 + open * 0.05})` }}>
      <div className="title">{list}<kbd className={f >= enter - 3 ? "on" : ""}>{f >= b(steps.at(-1)![0]) ? "Enter" : "Super+V"}</kbd></div><Crop file={file} frame={frame} s={s} x={96} y={97} w={1236} h={1213} size={[1440, 1400]} /></div>}
    {f >= enter && !pasted && <div style={{ position: "absolute", left: mix(row.left, land.left, t), top: mix(row.top, land.top, t), width: land.width, transformOrigin: "0 0", transform: `scale(${mix(row.width / land.width, 1, t)})` }}>{fly}</div>}
    <Word up ink="#fff">{word}</Word></AbsoluteFill>
}
const SSH = "ssh -N -L 5432:db.internal:5432 bastion.example.com"
const Prompt = () => <><b>~/api</b> $ </>
const Terminal = ({ word, list }: { word: string; list: string }) => { const f = useCurrentFrame(), blink = Math.floor(f / 28) % 2 === 0
  return <Desk title="Terminal" paper={TERM} word={word} list={list} y={840} file="f1" steps={[[2, 150], [4, 192], [4.5, 195], [5, 215]]}
    app={(pasted) => <pre className="term"><Prompt />psql -h localhost orders{"\n"}psql: error: connection to server at{"\n"}"localhost" (127.0.0.1), port 5432{"\n"}failed: Connection refused{"\n"}<Prompt />{pasted ? <mark>{SSH}</mark> : <u style={{ opacity: blink || f >= b(OPEN) ? 1 : 0 }} />}</pre>}
    fly={<pre className="term fly">{SSH.slice(0, 34)}{"\n"}{SSH.slice(34)}</pre>} row={{ left: 169, top: 975, width: 440 }} land={{ left: 246, top: 724, width: 755 }} /> }
/* Writer: its menus, and under them the page from the second paragraph. */
const DOC = { file: "h1", s: 1000 / 1056, x: 0, size: [1080, 1920] as [number, number] }, CHART = { x: 40, y: 570, w: 980, h: 522 }
const Writer = ({ word, list }: { word: string; list: string }) => <Desk title="report.odt - LibreOffice Writer" paper="#fff" word={word} list={list} y={815} file="f2" steps={[[2, 150], [3.5, 215], [4, 242], [4.5, 264], [5, 286], [5.5, 298]]}
  app={(pasted) => <><Crop {...DOC} frame={pasted ? 530 : 425} y={0} w={1056} h={110} /><Crop {...DOC} frame={pasted ? 530 : 425} y={395} w={1056} h={1140} /></>}
  fly={<Crop {...DOC} {...CHART} frame={530} />} row={{ left: 169, top: 1370, width: 206 }} land={{ left: 40 + CHART.x * DOC.s, top: 490 + 104 + (CHART.y - 395) * DOC.s, width: CHART.w * DOC.s }} />

/* The end slides in like a workspace. The address is pasted, and then it stays on the screen. */
const End = () => { const f = useCurrentFrame()
  return <AbsoluteFill style={{ background: "#0e171c", transform: `translateY(${(1 - out(f, 0, 28)) * 1920}px)` }}><Img src={staticFile("site.jpg")} style={{ position: "absolute", width: 1080, top: 430 }} />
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
    <Cut from={20} to={30}><Terminal word={w.search} list={w.list} /></Cut><Cut from={30} to={40}><Writer word={w.images} list={w.list} /></Cut>
    {[22, 24, 24.5, 25, 26.5, 32, 33.5, 34, 34.5, 35, 35.5, 36.5].map((x) => <Sound key={x} at={x} file="key" volume={0.4} />)}{[16, 27, 37].map((x) => <Sound key={x} at={x} file="tap" volume={0.45} />)}
    <Sequence from={LATER}>
    {([[32, 142], [33, 160], [34, 212], [35, 260], [36, 304], [37, 358]] as const).map(([x, from], i, all) => <Cut key={x} from={x} to={all[i + 1]?.[0] ?? 38}><Shot {...log} from={from} /></Cut>)}
    <Cut from={32} to={38}><Word up size={150}>{w.event}</Word></Cut><Cut from={38} to={40}><Full bg="#6ee7c8" ink="#0e171c">{w.poll}</Full></Cut>
    <Cut from={40} to={42}><Shot file="f4" wide from={118} at={[720, 200]} z={0.78} bg={TERM} /></Cut><Cut from={42} to={44}><Shot file="f4" still wide from={200} at={[300, 200]} z={1.6} hit bg={TERM} /></Cut><Cut from={40} to={44}><Word>{w.cpu}</Word></Cut>
    <Cut from={44} to={46}><Once word={w.once} /></Cut><Cut from={46} to={48}><Saved word={w.saved} /></Cut>
    {SYSTEMS.slice(0, 5).map(([name, bg, ink], i) => <Cut key={name} from={56 + i} to={57 + i}><Full {...{ bg, ink }}>{name}</Full><Word up size={120} ink={ink === "#6ee7c8" ? "#fff" : ink}>{w.on}</Word></Cut>)}
    <Cut from={48} to={52}><Uinput word={w.via} /></Cut><Cut from={52} to={56}><Tiles word={w.into} app={w.app} /></Cut>
    <Sequence from={b(61)}><Full {...{ bg: "#0e171c", ink: "#6ee7c8" }}>Hyprland</Full><Word up size={120}>{w.on}</Word><Sequence from={b(62) - b(61)}><End /></Sequence></Sequence>
    {[48, 49, 50, 51, 52, 52.5, 53, 53.5, 54].map((x) => <Sound key={x} at={x} file="key" volume={0.4} />)}{[45, 46, 33, 34, 35, 36, 37, 42, 54.5, 63].map((x) => <Sound key={x} at={x} file="tap" volume={0.45} />)}
    </Sequence>
    </Sequence>
  </AbsoluteFill>
}
