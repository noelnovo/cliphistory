/* What happens on a copy and on a paste. The moving light is Magic UI's Animated Beam. */
import { useRef, type RefObject } from "react"
import { AnimatedBeam } from "@/components/ui/animated-beam"

const Node = ({ at, name, does, main }: { at: RefObject<HTMLDivElement | null>; name: string; does: string; main?: boolean }) =>
  <div ref={at} className={`relative z-10 grid flex-1 content-center border-2 px-2 py-3 text-center sm:max-w-52 sm:px-4 ${main ? "border-focus bg-focus text-ink" : "border-line bg-[#282828]"}`}><b className="font-mono text-[.8rem] font-normal sm:text-base">{name}</b><span className={`text-[.8rem] leading-tight sm:text-sm ${main ? "" : "text-mist"}`}>{does}</span></div>

function Lane({ title, nodes, delay }: { title: string; nodes: [string, string][]; delay: number }) {
  const box = useRef<HTMLDivElement>(null), a = useRef<HTMLDivElement>(null), b = useRef<HTMLDivElement>(null), c = useRef<HTMLDivElement>(null)
  const beam = { containerRef: box, pathColor: "#a89984", pathOpacity: 0.7, gradientStartColor: "#fe8019", gradientStopColor: "#fabd2f", duration: 2.2, repeatDelay: 2.6 }
  return <div><h3 className="mb-2">{title}</h3><div ref={box} className="relative flex justify-between gap-5 sm:gap-10">
    {[a, b, c].map((r, i) => <Node key={i} at={r} name={nodes[i][0]} does={nodes[i][1]} main={nodes[i][0] === "cliphistory"} />)}
    <AnimatedBeam {...beam} fromRef={a} toRef={b} delay={delay} /><AnimatedBeam {...beam} fromRef={b} toRef={c} delay={delay + 0.9} /></div></div>
}
export default function Flow() {
  return <div className="grid gap-8">
    <Lane title="You copy" delay={0} nodes={[["compositor", "sends an event"], ["cliphistory", "wakes up"], ["SQLite", "saves it in 5 ms"]]} />
    <Lane title="You press the shortcut" delay={2.4} nodes={[["cliphistory", "has the list"], ["picker", "draws it with OpenGL"], ["uinput", "types Shift+Insert"]]} />
  </div>
}
