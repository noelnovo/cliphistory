// A small copy of the picker: filter, arrow keys, Enter and click.
const $ = (id) => document.getElementById(id)
const q = $("q"), pick = $("pick"), open = $("open"), line = $("line"), term = $("term"), doc = $("doc"), spot = $("spot")
const rows = [...$("rows").children], none = pick.querySelector(".none")
let at = 0
const shown = () => rows.filter((r) => !r.hidden)
function select(i) {
  const list = shown()
  at = Math.max(0, Math.min(i, list.length - 1))
  rows.forEach((r) => r.setAttribute("aria-selected", String(r === list[at])))
  if (list[at]) {
    q.setAttribute("aria-activedescendant", list[at].id)
    const ul = list[at].parentElement, top = list[at].offsetTop
    if (top < ul.scrollTop) ul.scrollTop = top
    else if (top + list[at].offsetHeight > ul.scrollTop + ul.clientHeight) ul.scrollTop = top + list[at].offsetHeight - ul.clientHeight
  } else q.removeAttribute("aria-activedescendant")
}
function show(document) { doc.hidden = !document; term.hidden = !!document }
function close(row) {
  pick.hidden = true
  open.hidden = false
  if (row) {
    const img = row.querySelector("img")
    // Text goes to the terminal and an image to the document.
    show(img)
    if (img) { const copy = img.cloneNode(); copy.alt = "The pasted chart"; spot.replaceChildren(copy) }
    else line.textContent = row.querySelector(".t").textContent
  }
}
q.addEventListener("input", () => {
  const word = q.value.trim().toLowerCase()
  rows.forEach((r) => { r.hidden = !r.textContent.toLowerCase().includes(word) })
  none.hidden = shown().length > 0
  select(0)
})
q.addEventListener("keydown", (e) => {
  if (e.isComposing) return
  if (e.key === "ArrowDown") select(at + 1)
  else if (e.key === "ArrowUp") select(at - 1)
  else if (e.key === "Enter") { if (!shown()[at]) return; close(shown()[at]); open.focus({ preventScroll: true }) }
  else if (e.key === "Escape") { close(); open.focus({ preventScroll: true }) }
  else return
  e.preventDefault()
})
rows.forEach((r) => r.addEventListener("click", () => close(r)))
open.addEventListener("click", () => {
  pick.hidden = false
  open.hidden = true
  line.replaceChildren()
  spot.replaceChildren()
  q.value = ""
  q.dispatchEvent(new Event("input"))
  q.focus({ preventScroll: true })
})
select(0)
if (matchMedia("(prefers-reduced-motion: reduce)").matches) document.querySelectorAll("video[autoplay]").forEach((v) => { v.removeAttribute("autoplay"); v.pause() })
