import { Composition, registerRoot } from "remotion"
import { BEAT_LENGTH, Beat, Reel } from "./reel"
import { plan, type Lang } from "./script"

/* The music is from Mixkit: "Kraft Twerk" (115) and "Minimal Emotion" (160), by Alejandro Magaña. Its free licence allows adverts and social media. */
const MUSIC: Record<Lang, string> = { es: "music-115", en: "music-160" }
registerRoot(() => <>{(["es", "en"] as Lang[]).map((lang) => <Composition key={lang} id={`cliphistory-${lang}`} component={Reel} defaultProps={{ lang, music: MUSIC[lang] }} durationInFrames={plan(lang).length} width={1080} height={1920} fps={30} />)}
  {(["es", "en"] as Lang[]).map((lang) => <Composition key={lang} id={`cliphistory-beat-${lang}`} component={Beat} defaultProps={{ lang }} durationInFrames={BEAT_LENGTH} width={1080} height={1920} fps={30} />)}</>)
