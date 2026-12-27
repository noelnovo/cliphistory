/* The words of the video. Each line is one subtitle, and the picture follows the lines.
   When the voice is recorded, put it in public/voice.wav, set VOICE and give each line
   its start in seconds: { t: "...", at: 12.4 }. Lines without a start are timed by their length. */
export const VOICE = false

export type Line = { t: string; at?: number }
const lines = (s: string): Line[] => s.trim().split("\n").map((t) => ({ t: t.trim() }))

export const SCRIPT = {
  race: lines(`
    Copio algo.
    Abro el historial en los dos.
    cliphistory ya está.
    Windows 11 sigue cargando.`),
  why: lines(`
    Win + V carga un motor web: el del Edge antiguo.
    cliphistory son 9 megas de Rust
    que pintan la lista con OpenGL.`),
  sleep: lines(`
    Y mientras no copias, duerme.
    Copias, y el compositor lo despierta.
    8 megas de RAM. Y cero CPU en reposo.`),
  text: lines(`
    Caso real: la base de datos no contesta.
    Se me ha caído el túnel, y el comando lo copié ayer.
    Atajo…
    …ese, ese, hache…
    …Enter. Ya está en la terminal.`),
  image: lines(`
    Con imágenes, lo mismo.
    Estoy con un informe y me falta la gráfica.
    La copié hace un rato. La busco…
    …Enter, y ya está en el documento.
    Y es el PNG original, no una miniatura.`),
  end: lines(`
    Va en Wayland y en X11.
    También en GNOME y en KDE.
    El código está aquí.`),
}
export type Scene = keyof typeof SCRIPT

const FPS = 30, WORDS = 3.1, GAP = 0.22, PAUSE: Partial<Record<Scene, number>> = { race: 1.6, why: 0.8, sleep: 0.8, text: 1.2, image: 1.6, end: 5.5 }
/* Extra time after a line, in seconds, where the picture needs it. */
const HOLD: Record<string, number> = { "race:0": 0.8, "race:1": 0.4, "race:2": 0.4, "why:0": 0.6, "sleep:1": 1, "text:2": 1, "text:3": 0.6, "image:2": 0.9, "image:3": 0.9 }

const spoken = (t: string) => Math.max(0.9, t.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).reduce((n, w) => n + Math.max(0.55, w.length / 5.2), 0) / WORDS)
let clock = 0
export const PLAN = (Object.keys(SCRIPT) as Scene[]).map((name) => {
  const from = SCRIPT[name][0].at ?? clock
  const at = SCRIPT[name].map((l, i) => { const start = l.at ?? clock; clock = start + spoken(l.t) + GAP + (HOLD[`${name}:${i}`] ?? 0); return Math.round((start - from) * FPS) })
  clock += PAUSE[name] ?? 0.3
  return { name, from: Math.round(from * FPS), at, lines: SCRIPT[name] }
})
export const LENGTH = Math.round(clock * FPS)
