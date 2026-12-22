import type { APIRoute } from "astro";

// Every crawler may read the site, the AI ones too: being known is what it's for.
export const GET: APIRoute = ({ site }) =>
  new Response(
    `User-agent: *\nAllow: /\n\nSitemap: ${new URL("/sitemap-index.xml", site).href}\n`,
  );
