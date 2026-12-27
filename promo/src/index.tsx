import { Composition, registerRoot } from "remotion"
import { Reel } from "./reel"
import { LENGTH } from "./script"

registerRoot(() => <Composition id="cliphistory-es" component={Reel} durationInFrames={LENGTH} width={1080} height={1920} fps={30} />)
