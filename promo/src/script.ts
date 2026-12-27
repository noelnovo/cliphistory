/* The words of the videos, one set for each language. Each line is one subtitle, and the picture follows the lines.
   When a voice is recorded, put it in public/voice-es.wav or voice-en.wav, add the language to VOICE and give each line
   its start in seconds: { t: "...", at: 12.4 }. Lines without a start are timed by their length. */
export type Lang = "es" | "en"
export const VOICE: Lang[] = []

export type Line = { t: string; at?: number }
const lines = (s: string): Line[] => s.trim().split("\n").map((t) => ({ t: t.trim() }))

export const SCRIPT = {
  es: {
    nav: lines(`
      500 copias. Mantengo la flecha.
      Suelto.
      Y el de arriba sigue bajando.
      Es un clon de Win + V. El de abajo es cliphistory.`),
    picks: lines(`
      Pego una captura 4K. Los dos, al momento.
      Ahora, la segunda.
      El clon abre tarde.
      Y el Enter no hace nada.`),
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
    picks: lines(`
      I paste a 4K screenshot. Both are instant.
      Now the second one.
      The clone opens late.
      And Enter does nothing.`),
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
      Shortcut…
      …s, s, h…
      …Enter. It's in the terminal.`),
    end: lines(`
      It runs on Wayland and X11.
      On GNOME and KDE too.
      The code is here.`),
  },
}
export type Scene = keyof (typeof SCRIPT)["es"]

/* The words inside the pictures. */
export const WORDS = {
  es: { filmed: "Grabación real: X11, 2 núcleos, sin tarjeta gráfica", source: "Visto en el código de la versión 0.7.1", web: "motor web", rows: "repasa las 500 filas", often: "lee la imagen", binary: "9 MB", draws: "pinta la lista", waits: "espera a que copies", wait: "Avisos", copied: "has copiado algo", or: "Wayland o X11", awake: "despierto", asleep: "durmiendo", saved: "guardado en 5 ms", history: "historial", measured: "Con 500 entradas. CPU medida durante 60 s en reposo.", where: "Dónde funciona", yes: "sí" },
  en: { filmed: "Real recording: X11, 2 cores, no graphics card", source: "From the source code of version 0.7.1", web: "web engine", rows: "goes through 500 rows", often: "reads the image", binary: "9 MB", draws: "draws the list", waits: "waits until you copy", wait: "Events", copied: "you copied something", or: "Wayland or X11", awake: "awake", asleep: "sleeping", saved: "saved in 5 ms", history: "history", measured: "With 500 entries. CPU measured for 60 s at rest.", where: "Where it works", yes: "yes" },
}

const FPS = 30, SPEED = 3.1, GAP = 0.22, PAUSE: Partial<Record<Scene, number>> = { nav: 0.5, picks: 1.2, why: 0.8, sleep: 0.8, text: 1.2, end: 5.5 }
/* Extra time after a line, in seconds, where the picture needs it. */
const HOLD: Record<string, number> = { "why:0": 0.4, "sleep:1": 1, "text:2": 1, "text:3": 0.6 }
/* The recordings run at their real speed, so these lines wait for their moment in them. */
const MIN: Record<string, number> = { "nav:1": 3.1, "nav:2": 4.1, "nav:3": 6.6, "picks:1": 5, "picks:2": 7, "picks:3": 9.2 }

const spoken = (t: string) => Math.max(0.9, t.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).reduce((n, w) => n + Math.max(0.55, w.length / 5.2), 0) / SPEED)
export type Plan = { name: Scene; from: number; at: number[]; lines: Line[] }
export function plan(lang: Lang) {
  let clock = 0
  const all: Plan[] = (Object.keys(SCRIPT[lang]) as Scene[]).map((name) => {
    const said = SCRIPT[lang][name], from = said[0].at ?? clock
    const at = said.map((l, i) => { const start = l.at ?? Math.max(clock, from + (MIN[`${name}:${i}`] ?? 0)); clock = start + spoken(l.t) + GAP + (HOLD[`${name}:${i}`] ?? 0); return Math.round((start - from) * FPS) })
    clock += PAUSE[name] ?? 0.3
    return { name, from: Math.round(from * FPS), at, lines: said }
  })
  return { all, length: Math.round(clock * FPS) }
}
