// @ts-check
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, fontProviders } from "astro/config";

export default defineConfig({
  site: "https://matinee-app.github.io",
  trailingSlash: "never",
  build: { format: "file" }, // /guide.html, which GitHub Pages serves as /guide
  integrations: [sitemap()],
  // Downloaded at build and served from here
  fonts: [
    {
      provider: fontProviders.google(),
      name: "Barlow Condensed",
      cssVariable: "--font-barlow",
      weights: [700],
      styles: ["normal"],
      subsets: ["latin"],
      fallbacks: ["Arial Narrow", "sans-serif"],
    },
  ],
  vite: { plugins: [tailwindcss()] },
});
