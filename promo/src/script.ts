/* The words of the video. Each line is one subtitle, and the picture follows the lines.
   When the voice is recorded, put it in public/voice.wav, set VOICE and give each line
   its start in seconds: { t: "...", at: 12.4 }. Lines without a start are timed by their length.
   The first scene draws the Windows panel. To show a recording of it, put it in
   public/win.mp4 and set WIN. */
export const VOICE = false
export const WIN = false

export type Line = { t: string; at?: number }
const lines = (s: string): Line[] => s.trim().split("\n").map((t) => ({ t: t.trim() }))

export const SCRIPT = {
  win: lines(`
    Windows 11. Pulso Windows + V…
    …y espero.
    Para ver una lista de cosas que ya he copiado.`),
  stack: lines(`
    ¿Qué está haciendo? Mira lo que carga.
    No se abre una ventanita: entra TextInputHost,
    el mismo proceso de los emojis y el teclado táctil.
    La interfaz va en XAML.
    Y dentro carga edgehtml.dll,
    el motor web del Edge antiguo, retirado en 2021.
    Un motor web para enseñarte una lista.
    No te fíes de mí: abre Win + V y lanza este tasklist.`),
  linux: lines(`
    ¿Y en Linux? Pues depende.
    Con cliphist, las tuberías y el menú los pones tú.
    CopyQ hace de todo, pero es una aplicación Qt entera.
    Yo solo quería la ventanita. Y que saliera ya.`),
  sleep: lines(`
    Así que la he hecho en Rust.
    Hay un proceso, y está dormido.
    No pregunta cada poco si has copiado algo:
    copias, y el compositor lo despierta.
    Lo guarda en SQLite y se vuelve a dormir.
    8 megas de RAM. Y cero CPU en reposo.`),
  fast: lines(`
    ¿Y por qué abre rápido? Porque hay poco que abrir.
    Un binario de 9 megas lee la lista
    y la pinta directamente con OpenGL.
    Ni motor web, ni Qt, ni GTK.
    88 milisegundos, y sin tarjeta gráfica.`),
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
    Va en Wayland, probado en Sway, y en X11.
    En GNOME con Wayland, todavía no.
    El código y las medidas están aquí.`),
}
export type Scene = keyof typeof SCRIPT

const FPS = 30, WORDS = 3.1, GAP = 0.22, PAUSE: Partial<Record<Scene, number>> = { text: 1.2, image: 1.6, end: 5.5, fast: 0.8 }
/* Extra time after a line, in seconds, where the picture needs it. */
const HOLD: Record<string, number> = { "win:0": 0.6, "win:1": 1.2, "stack:6": 0.8, "stack:7": 1.6, "text:2": 1, "text:3": 0.6, "image:2": 0.9, "image:3": 0.9, "sleep:3": 0.5 }

const spoken = (t: string) => Math.max(0.9, t.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).reduce((n, w) => n + Math.max(0.55, w.length / 5.2), 0) / WORDS)
let clock = 0
export const PLAN = (Object.keys(SCRIPT) as Scene[]).map((name) => {
  const from = SCRIPT[name][0].at ?? clock
  const at = SCRIPT[name].map((l, i) => { const start = l.at ?? clock; clock = start + spoken(l.t) + GAP + (HOLD[`${name}:${i}`] ?? 0); return Math.round((start - from) * FPS) })
  clock += PAUSE[name] ?? 0.3
  return { name, from: Math.round(from * FPS), at, lines: SCRIPT[name] }
})
export const LENGTH = Math.round(clock * FPS)
