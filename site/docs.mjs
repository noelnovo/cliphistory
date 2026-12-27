// Copies ../docs into the site, so that the pages always come from the repository.
// Starlight takes the title from the front matter; here it is the first heading.
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs"

const from = new URL("../docs/", import.meta.url), to = new URL("./src/content/docs/docs/", import.meta.url)
const repo = "https://github.com/noelnovo/cliphistory"
rmSync(to, { recursive: true, force: true })
mkdirSync(to, { recursive: true })
const pages = readdirSync(from).filter((f) => f.endsWith(".md")).map((file) => {
  const text = readFileSync(new URL(file, from), "utf8"), title = text.match(/^# (.+)$/m)?.[1]
  if (!title) throw new Error(`docs/${file} has no first heading`)
  const body = text.replace(/^# .+\n/m, "").replaceAll("](../README.md", `](${repo}#readme`).replace(/\]\((\w[\w-]*)\.md/g, "](/docs/$1/")
  writeFileSync(new URL(file, to), `---\ntitle: ${JSON.stringify(title)}\neditUrl: ${repo}/edit/dev/docs/${file}\n---\n${body}`)
  return `- [${title}](/docs/${file.slice(0, -3)}/)`
})
writeFileSync(new URL("index.md", to), `---\ntitle: Documentation\n---\n${pages.join("\n")}\n- [Write your own module](${repo}#module-development-guide)\n`)
