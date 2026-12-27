/* The picker, on a small desktop: text goes to the terminal and an image to the report.
   It also keeps what the visitor copies on this page. Nothing leaves the browser. */
import { Command } from "cmdk"
import { flushSync } from "react-dom"
import { useEffect, useRef, useState, type ReactNode } from "react"

type Entry = { id: string; text?: string; image?: string }
const START: Entry[] = [
  { id: "a", text: "panicked at src/pool.rs:88: called `Option::unwrap()` on a `None` value" },
  { id: "b", image: "/spike.png" },
  { id: "c", text: "kubectl -n prod rollout undo deploy/api" },
  { id: "d", text: "SELECT id, status, created_at\nFROM orders\nWHERE status = 'stuck';" },
  { id: "e", text: "9f3c1e7" },
  { id: "f", text: "ssh -N -L 5432:db.internal:5432 bastion.example.com" },
  { id: "g", text: "docker system df -v" },
]
const words = (e: Entry) => e.text ?? "[image image/png 31.1KB] 900x480"
const Window = ({ title, paper, focus, children, className = "" }: { title: string; paper?: boolean; focus?: boolean; children: ReactNode; className?: string }) =>
  <div className={`tile ${paper ? "paper" : ""} ${className}`} data-focus={focus || undefined}><header><span>{title}</span></header>{children}</div>

/* cmdk scrolls to the selected row with scrollIntoView, and that also moves the page. This moves only the list. */
function stay(row: HTMLElement | null) {
  if (row) row.scrollIntoView = () => {
    const list = row.closest("[cmdk-list]"), r = row.getBoundingClientRect(), l = list?.getBoundingClientRect()
    if (!list || !l) return
    if (r.top < l.top) list.scrollTop -= l.top - r.top
    else if (r.bottom > l.bottom) list.scrollTop += r.bottom - l.bottom
  }
}

export default function Demo() {
  const [entries, setEntries] = useState(START), [open, setOpen] = useState(false), [query, setQuery] = useState("")
  const [line, setLine] = useState(""), [chart, setChart] = useState(false), [last, setLast] = useState("")
  const [picked, setPicked] = useState("a")
  const box = useRef<HTMLDivElement>(null), input = useRef<HTMLInputElement>(null), again = useRef<HTMLButtonElement>(null), next = useRef(0)

  useEffect(() => {
    const add = (text: string) => {
      if (!text.trim()) return
      const id = `n${next.current++}`
      setEntries((now) => [{ id, text }, ...now.filter((e) => e.text !== text)].slice(0, 30)); setPicked(id)
    }
    const copied = () => add(String(window.getSelection()))
    const button = (e: Event) => add((e as CustomEvent<string>).detail)
    const key = (e: KeyboardEvent) => {
      if (e.key !== "v" || e.ctrlKey || e.metaKey || e.altKey || (e.target as HTMLElement).closest("input,textarea,select")) return
      e.preventDefault(); show()
    }
    // The "Try it" button of the page. On a phone the desktop is below it.
    const tryIt = () => { show(); box.current?.scrollIntoView({ block: "nearest" }) }
    window.addEventListener("cliphistory:open", tryIt)
    document.addEventListener("copy", copied); window.addEventListener("cliphistory:copied", button); document.addEventListener("keydown", key)
    return () => { window.removeEventListener("cliphistory:open", tryIt); document.removeEventListener("copy", copied); window.removeEventListener("cliphistory:copied", button); document.removeEventListener("keydown", key) }
  }, [])

  function show() { flushSync(() => { setQuery(""); setOpen(true) }); input.current?.focus({ preventScroll: true }) }
  function close(entry?: Entry) {
    setOpen(false)
    if (entry?.image) { setChart(true); setLast("The chart is in the report.") }
    else if (entry) { setLine(entry.text!); setLast("The text is in the terminal.") }
    requestAnimationFrame(() => again.current?.focus({ preventScroll: true }))
  }

  return <div ref={box} className="relative grid h-full scroll-mt-10 min-h-[42rem] grid-rows-[minmax(0,2fr)_minmax(0,5fr)] gap-2">
    <Window title="foot: ~/orders" focus={!!line}><div className="overflow-hidden px-3 py-2 font-mono text-sm leading-relaxed">
      <p><span className="text-focus">~/orders</span> $ nc -vz localhost 5432</p><p className="text-mist">nc: connect to localhost port 5432 (tcp) failed: Connection refused</p>
      <p className="break-words whitespace-pre-wrap"><span className="text-focus">~/orders</span> $ <span data-line>{line}</span><span className="ml-px inline-block h-[1.1em] w-[.55em] bg-mist align-[-.2em]" /></p></div></Window>
    <Window title="incident-report.odt" paper focus={chart}><div className="overflow-hidden px-[clamp(1rem,6%,3rem)] py-4 text-[.95rem]">
      <p className="mb-1 text-xl font-semibold">Incident report: slow orders</p><p className="mb-2">On Tuesday at 14:02 the orders API started to answer slowly. The p99 latency during the incident:</p>
      {chart ? <img src="/spike.png" width={900} height={480} alt="Latency chart with a spike, pasted into the report" className="w-full max-w-[34rem]" /> : <span className="inline-block h-5 w-px bg-ink" />}</div></Window>
    <p className="sr-only" aria-live="polite">{last}</p>
    {open ? <Command label="Clipboard history" value={picked} onValueChange={setPicked} filter={(_, search, keys) => (keys?.[0] ?? "").toLowerCase().includes(search.trim().toLowerCase()) ? 1 : 0}
      onKeyDown={(e) => { if (e.key === "Escape") { e.preventDefault(); close() } }}
      className="absolute inset-x-3 top-[5.75rem] mx-auto max-w-[34rem] border-2 border-[#6ee7c8] bg-[#1b1b1b] p-2.5 text-white shadow-[0_24px_60px_#000a]">
      <Command.Input ref={input} value={query} onValueChange={setQuery} placeholder="filter…" className="mb-1.5 w-full bg-[#0a0a0a] px-2.5 py-1.5 outline-none placeholder:text-[#9a9a9a] focus-visible:ring-2 focus-visible:ring-[#c8d6ee]" />
      <Command.List className="max-h-[22rem] overflow-y-auto [scrollbar-color:#666_transparent] [scrollbar-width:thin]">
        <Command.Empty className="p-2.5 text-[#ccc]">Nothing in the history matches.</Command.Empty>
        {entries.map((e, i) => <Command.Item ref={stay} key={e.id} value={e.id} keywords={[words(e)]} onSelect={() => close(e)} className="flex cursor-pointer items-center gap-3 px-2 py-1.5 leading-snug data-[selected=true]:bg-row">
          <span aria-hidden="true" className="font-mono text-[.8rem] text-[#a9b8d0] in-data-[selected=true]:text-white">[{String(i + 1).padStart(3, "0")}]</span>
          {e.image && <img src={e.image} width={900} height={480} alt="" className="h-14 w-auto" />}<span className="line-clamp-3 min-w-0 break-words whitespace-pre-wrap">{words(e)}</span></Command.Item>)}
      </Command.List></Command>
      : <button ref={again} type="button" onClick={show} className="btn absolute inset-x-0 bottom-5 mx-auto w-max shadow-[0_8px_30px_#0006]"><kbd className="key">V</kbd> Open the history</button>}
  </div>
}
