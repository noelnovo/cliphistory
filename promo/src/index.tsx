import { Composition, registerRoot } from "remotion"
import { LENGTH, Reel } from "./reel"

registerRoot(() => <>{(["en", "es"] as const).map((lang) => <Composition key={lang} id={`cliphistory-${lang}`} component={Reel} defaultProps={{ lang }} durationInFrames={LENGTH} width={1080} height={1920} fps={60} />)}</>)
