import react from "@astrojs/react"
import starlight from "@astrojs/starlight"
import tailwindcss from "@tailwindcss/vite"
import { defineConfig } from "astro/config"

export default defineConfig({
  site: "https://cliphistory.noelnovo.dev",
  telemetry: false,
  integrations: [
    starlight({
      title: "cliphistory",
      favicon: "/favicon.svg",
      pagefind: false,
      social: [{ icon: "github", label: "GitHub", href: "https://github.com/noelnovo/cliphistory" }],
      sidebar: [{ label: "Overview", link: "/docs/" }, { label: "Command line", link: "/docs/cli/" }, { label: "Configuration", link: "/docs/configuration/" }],
      customCss: ["./src/styles/fonts.css", "./src/styles/docs.css"],
      credits: false,
    }),
    react(),
  ],
  vite: { plugins: [tailwindcss()], resolve: { alias: { "@": new URL("./src", import.meta.url).pathname } } },
})
