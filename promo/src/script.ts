/* The words of the videos, one set for each language. Each line is one subtitle, and the picture follows the lines.
   With a recording in public/voice-es.wav or voice-en.wav, CUTS says which seconds of it belong to each line.
   Without one, the lines are timed by their length. */
export type Lang = "es" | "en"
export const CUTS: Partial<Record<Lang, Record<string, [from: number, to: number][]>>> = {
  es: {
    "nav:0": [[0.85, 3.06]], "nav:1": [[3.06, 3.7]], "nav:2": [[3.92, 5.12]], "nav:3": [[5.48, 6.85], [9.08, 10.45]],
    "picks:0": [[18.55, 19.85]], "picks:1": [[23.88, 24.92]], "picks:2": [[25.24, 26.28]],
    "why:0": [[26.79, 28.44]], "why:1": [[29.27, 30.06], [30.2, 31.34]], "why:2": [[31.63, 33.97]], "why:3": [[34.3, 35.15], [35.41, 36.18], [36.51, 37.66]],
    "sleep:0": [[38.88, 40.42]], "sleep:1": [[41.05, 42.85]], "sleep:2": [[43.2, 45.34]],
    "text:0": [[45.84, 47]], "text:1": [[47.17, 49.44]], "text:2": [[49.66, 50.12]], "text:3": [[50.57, 51.16], [52.04, 52.48]], "text:4": [[54, 54.46], [55.3, 56.24]],
    "end:0": [[56.57, 58.34]], "end:1": [[58.47, 60.4]], "end:2": [[60.82, 61.55]],
  },
  // A copy of the same voice, made with OpenVoice: see voice.py
  en: {
    "nav:0": [[0.3, 3.32]], "nav:1": [[3.62, 4.53]], "nav:2": [[4.83, 6.39]], "nav:3": [[6.69, 9.77]],
    "boot:0": [[10.07, 11.95]], "boot:1": [[12.25, 16.0]],
    "picks:0": [[16.3, 18.1]], "picks:1": [[18.4, 19.97]], "picks:2": [[20.27, 21.74]],
    "score:0": [[22.04, 24.87]],
    "why:0": [[25.17, 27.34]], "why:1": [[27.64, 29.63]], "why:2": [[29.93, 33.02]], "why:3": [[33.32, 36.62]],
    "sleep:0": [[36.92, 38.98]], "sleep:1": [[39.28, 41.73]], "sleep:2": [[42.03, 45.89]],
    "text:0": [[46.19, 48.18]], "text:1": [[48.48, 51.88]], "text:2": [[52.18, 53.03]], "text:3": [[53.33, 55.19]], "text:4": [[55.49, 57.12]],
    "end:0": [[57.42, 60.1]], "end:1": [[60.4, 63.52]], "end:2": [[63.82, 64.9]],
  },
}

export type Line = { t: string }
const lines = (s: string): Line[] => s.trim().split("\n").map((t) => ({ t: t.trim() }))

export const SCRIPT = {
  es: {
    nav: lines(`
      500 copias. Mantengo la flecha.
      Suelto.
      Y el de arriba sigue bajando.
      Es un clon de Win + V. El de abajo es cliphistory.`),
    boot: lines(`
      Los arranco a la vez.
      cliphistory ya está. El clon, casi 2 segundos.`),
    picks: lines(`
      Pego una captura 4K.
      El clon abre tarde.
      Y el Enter no hace nada.`),
    score: lines(`
      Mismo equipo, mismas teclas.`),
    why: lines(`
      Por dentro, el clon es una página web.
      Con cada tecla repasa la lista entera.
      Y relee la imagen copiada dos veces por segundo.
      cliphistory es Rust, y solo pinta su ventana.`),
    sleep: lines(`
      Y mientras no copias, duerme.
      Copias, y el compositor lo despierta.
      8 megas de RAM. Y cero CPU en reposo.`),
    text: lines(`
      La base de datos no contesta.
      Se cayó el túnel, y el comando lo copié ayer.
      Atajo…
      …ese, ese, hache…
      …Enter. Ya está en la terminal.`),
    end: lines(`
      Va en Wayland y en X11.
      También en GNOME y en KDE.
      El código está aquí.`),
  },
  en: {
    nav: lines(`
      500 copies. I hold the arrow down.
      I let go.
      The top one keeps scrolling.
      That's a Win + V clone. Below it, cliphistory.`),
    boot: lines(`
      I start both at the same time.
      cliphistory is ready. The clone needs almost 2 seconds.`),
    picks: lines(`
      I paste a 4K screenshot.
      The clone opens late.
      And Enter does nothing.`),
    score: lines(`
      It is the same machine, and the same keys.`),
    why: lines(`
      Inside, the clone is a web page.
      Every key goes through the whole list.
      And it reads the copied image again, twice a second.
      cliphistory is Rust, and only draws its window.`),
    sleep: lines(`
      Until you copy something, it sleeps.
      You copy, and the compositor wakes it up.
      8 megabytes of RAM. Zero CPU at rest.`),
    text: lines(`
      The database is not answering.
      The tunnel dropped, and I copied that command yesterday.
      Shortcut.
      I type: s, s, h.
      Enter. It's in the terminal.`),
    end: lines(`
      It works on Wayland, and on X11.
      And also on GNOME, and on KDE Plasma.
      The code is here.`),
  },
}
export type Scene = keyof (typeof SCRIPT)["es"]

/* The words inside the pictures. */
export const WORDS = {
  es: { n1: "El clon guarda 50 por defecto. Aquí, 500 en los dos.", n2: "Una vez en marcha, los dos abren en 0,1 s", n3: "Con otra captura 4K ya en el portapapeles", clone: "El clon", ours: "cliphistory", mine: "EL MÍO", t1: "Bajar por 500 entradas", t2: "Arrancar desde cero", t3: "Pegar otra captura 4K", stopping: "sigue bajando", stopped: "en parar", starting: "arrancando", started: "en arrancar", opening: "abriendo", opened: "en abrir", pasting: "sin pegar", pasted: "en pegar", never: "no pega", sum: "Resultado", s1: "Parar al soltar ↓", s2: "Arrancar", s3: "Pegar otra 4K", none: "nada", comma: ",", filmed: "Grabación real: X11, 2 núcleos, sin tarjeta gráfica", source: "Visto en el código de la versión 0.7.1", web: "motor web", rows: "repasa las 500 filas", often: "lee la imagen", binary: "9 MB", draws: "pinta la lista", waits: "espera a que copies", wait: "Avisos", copied: "has copiado algo", or: "Wayland o X11", awake: "despierto", asleep: "durmiendo", saved: "guardado en 5 ms", history: "historial", measured: "Con 500 entradas. CPU medida durante 60 s en reposo.", where: "Dónde funciona", yes: "sí" },
  en: { n1: "The clone keeps 50 by default. Here, 500 in both.", n2: "Once running, both open in 0.1 s", n3: "With another 4K screenshot already in the clipboard", clone: "The clone", ours: "cliphistory", mine: "MINE", t1: "Scroll through 500 entries", t2: "Start from zero", t3: "Paste another 4K screenshot", stopping: "still moving", stopped: "to stop", starting: "starting", started: "to start", opening: "opening", opened: "to open", pasting: "not pasted", pasted: "to paste", never: "never pasted", sum: "Result", s1: "Stop when ↓ is released", s2: "Start", s3: "Paste another 4K", none: "never", comma: ".", filmed: "Real recording: X11, 2 cores, no graphics card", source: "From the source code of version 0.7.1", web: "web engine", rows: "goes through 500 rows", often: "reads the image", binary: "9 MB", draws: "draws the list", waits: "waits until you copy", wait: "Events", copied: "you copied something", or: "Wayland or X11", awake: "awake", asleep: "sleeping", saved: "saved in 5 ms", history: "history", measured: "With 500 entries. CPU measured for 60 s at rest.", where: "Where it works", yes: "yes" },
}

const FPS = 30, SPEED = 3.1, GAP = 0.22, PAUSE: Partial<Record<Scene, number>> = { nav: 0.6, boot: 1.4, picks: 2.6, score: 3, why: 0.8, sleep: 0.8, text: 1.2, end: 5.5 }
/* The silence between two cuts of one line, in seconds. */
export const BREATH = 0.16
/* Extra time after a line, in seconds, where the picture needs it. */
const HOLD: Record<string, number> = { "why:0": 0.4, "sleep:1": 1, "text:2": 1, "text:3": 0.6 }
/* The recordings run at their real speed, so these lines wait for their moment in them. */
const MIN: Record<string, number> = { "nav:1": 3.1, "nav:2": 3.9, "nav:3": 5.4, "boot:1": 1.6, "picks:0": 0.2, "picks:1": 2.4, "picks:2": 4.4 }

const spoken = (t: string) => Math.max(0.9, t.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).reduce((n, w) => n + Math.max(0.55, w.length / 5.2), 0) / SPEED)
export type Plan = { name: Scene; from: number; at: number[]; lines: Line[] }
const length = (lang: Lang, key: string, t: string) => { const cuts = CUTS[lang]?.[key]; return cuts ? cuts.reduce((n, [a, b]) => n + b - a + BREATH, -BREATH) : spoken(t) }
export function plan(lang: Lang) {
  let clock = 0
  const all: Plan[] = (Object.keys(SCRIPT[lang]) as Scene[]).map((name) => {
    const said = SCRIPT[lang][name], from = clock
    const at = said.map((l, i) => { const start = Math.max(clock, from + (MIN[`${name}:${i}`] ?? 0)); clock = start + length(lang, `${name}:${i}`, l.t) + GAP + (HOLD[`${name}:${i}`] ?? 0); return Math.round((start - from) * FPS) })
    clock += PAUSE[name] ?? 0.3
    return { name, from: Math.round(from * FPS), at, lines: said }
  })
  return { all, length: Math.round(clock * FPS) }
}
