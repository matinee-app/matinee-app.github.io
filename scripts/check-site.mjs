// Checks the built site: links inside it lead somewhere, no page loads anything from another site or runs a
// script, and search engines and link previews get what they need.
//   node scripts/check-site.mjs dist
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

/** @param {Map<string, string>} files every file of the site by its path, as "/guide.html", with the text of pages and styles
 * @returns {string[]} what is wrong */
export function problems(files) {
  const found = [];
  const page = (path) =>
    [path, `${path}.html`, `${path.replace(/\/$/, "")}/index.html`].find(
      (name) => files.has(name),
    );
  const foreign = (url) => /^([a-z]+:)?\/\//i.test(url);

  for (const [name, text] of files) {
    if (/\.(html|css)$/.test(name)) {
      for (const [, inUrl, imported] of text.matchAll(
        /url\(\s*["']?([^"')]+)|@import\s+["']([^"']+)/g,
      )) {
        const url = inUrl ?? imported;
        if (foreign(url)) found.push(`${name} loads ${url}`);
      }
    }
    if (!name.endsWith(".html")) continue;
    // JSON-LD is data, which browsers don't run
    if (/<script\b(?![^>]*type="application\/ld\+json")/i.test(text))
      found.push(`${name} has a script`);

    for (const [tag] of text.matchAll(
      /<(?:img|source|iframe|video|audio|embed|link)\b[^>]*>/gi,
    )) {
      if (
        /^<link/i.test(tag) &&
        !/\brel="?(?:stylesheet|preload|icon|modulepreload|preconnect)/i.test(
          tag,
        )
      )
        continue;
      for (const [, list] of tag.matchAll(
        /\s(?:src|srcset|href|poster)="([^"]*)"/gi,
      )) {
        for (const url of list
          .split(/,\s+/)
          .map((part) => part.trim().split(/\s/)[0])) {
          if (foreign(url)) found.push(`${name} loads ${url}`);
          else if (url.startsWith("/") && !page(url))
            found.push(`${name} loads ${url}, which isn't there`);
        }
      }
    }
    for (const [, href] of text.matchAll(/<a\b[^>]*\shref="([^"]*)"/gi)) {
      if (foreign(href) || /^(?:https?|mailto):/i.test(href)) continue;
      const [path, id] = href.split("#");
      const target = path ? page(path) : name;
      if (!target || (path && !path.startsWith("/")))
        found.push(`${name} links to ${href}, which isn't there`);
      else if (
        id &&
        !files.get(target).includes(` id="${decodeURIComponent(id)}"`)
      )
        found.push(`${name} links to ${href}, but that page has no such part`);
    }
  }
  return found;
}

/** What search engines and link previews would miss.
 * @param {Map<string, string>} files as for problems
 * @returns {string[]} */
export function metadataProblems(files) {
  const found = [];
  const seen = new Map();
  for (const [name, text] of files) {
    if (!name.endsWith(".html")) continue;
    const meta = (key) =>
      text.match(
        new RegExp(`<meta (?:name|property)="${key}" content="([^"]+)"`),
      )?.[1];
    const title = text.match(/<title>([^<]+)</)?.[1];
    const headings = text.match(/<h1\b/g)?.length ?? 0;
    if (headings !== 1) found.push(`${name} has ${headings} main headings`);

    const needed = { title, description: meta("description") };
    for (const key of ["og:title", "og:description", "og:image"])
      needed[key] = meta(key);
    const hidden = meta("robots")?.includes("noindex");
    if (!hidden) {
      needed["og:url"] = meta("og:url");
      needed.canonical = text.match(
        /<link rel="canonical" href="([^"]+)"/,
      )?.[1];
    }
    for (const [key, value] of Object.entries(needed))
      if (!value) found.push(`${name} has no ${key}`);

    const image = needed["og:image"];
    if (image && !(URL.canParse(image) && files.has(new URL(image).pathname)))
      found.push(`${name} shows ${image} in link previews, which isn't there`);

    if (!hidden) {
      for (const key of ["title", "description"]) {
        const id = `${key}: ${needed[key]}`;
        if (needed[key] && seen.has(id))
          found.push(`${name} has the same ${key} as ${seen.get(id)}`);
        seen.set(id, name);
      }
    }
    for (const [, json] of text.matchAll(
      /<script\b[^>]*ld\+json[^>]*>([\s\S]*?)<\/script>/g,
    )) {
      try {
        JSON.parse(json);
      } catch {
        found.push(`${name} has structured data that can't be read`);
      }
    }
  }
  return found;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const root = process.argv[2] ?? "dist";
  const files = new Map();
  for (const entry of await readdir(root, {
    recursive: true,
    withFileTypes: true,
  })) {
    if (!entry.isFile()) continue;
    const path = join(entry.parentPath, entry.name);
    const name = path.slice(join(root).length).replaceAll("\\", "/");
    files.set(
      name,
      /\.(html|css)$/.test(name) ? await readFile(path, "utf8") : "",
    );
  }
  const found = [...problems(files), ...metadataProblems(files)];
  for (const name of [
    "/index.html",
    "/robots.txt",
    "/llms.txt",
    "/sitemap-index.xml",
  ])
    if (!files.has(name)) found.push(`${root} has no ${name}`);
  console.log(
    found.length ? found.join("\n") : `${files.size} files, nothing wrong`,
  );
  process.exitCode = found.length ? 1 : 0;
}
