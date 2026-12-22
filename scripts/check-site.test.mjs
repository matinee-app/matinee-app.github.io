import assert from "node:assert/strict";
import { test } from "node:test";
import { metadataProblems, problems } from "./check-site.mjs";

const site = (index, more = {}) =>
  problems(
    new Map(
      Object.entries({
        "/index.html": index,
        "/guide.html": '<h2 id="keys">Keys</h2>',
        "/a.webp": "",
        ...more,
      }),
    ),
  );

test("a sound site has nothing wrong", () => {
  const page = `<link rel="canonical" href="https://x.y/"><img src="/a.webp" srcset="/a.webp 1x, /a.webp 2x">
    <a href="/guide#keys">a</a><a href="/">b</a><a href="https://mpv.io">c</a>`;
  assert.deepEqual(site(page), []);
});

test("a link to a page or a part of one that isn't there is found", () => {
  assert.equal(site('<a href="/gone">a</a>').length, 1);
  assert.equal(site('<a href="/guide#gone">a</a>').length, 1);
  assert.equal(site('<a href="#gone">a</a>').length, 1);
  assert.equal(site('<a href="guide.md">a</a>').length, 1);
});

test("anything loaded from another site is found", () => {
  assert.equal(site('<img src="https://x.y/a.png">').length, 1);
  assert.equal(
    site('<img src="/a.webp" srcset="/a.webp 1x, https://x.y/a.png 2x">')
      .length,
    1,
  );
  assert.equal(site('<link rel="stylesheet" href="//x.y/a.css">').length, 1);
  assert.equal(
    site("", { "/a.css": "@font-face{src:url(https://x.y/a.woff2)}" }).length,
    1,
  );
  assert.equal(
    site("", { "/a.css": '@import "https://x.y/a.css";' }).length,
    1,
  );
});

test("structured data is no script", () =>
  assert.deepEqual(site('<script type="application/ld+json">{}</script>'), []));

test("a script is found", () =>
  assert.equal(site("<script>1</script>").length, 1));

const described = ({
  title = "Home",
  more = "",
} = {}) => `<title>${title}</title>
  <meta name="description" content="About ${title}"><link rel="canonical" href="https://x.y/">
  <meta property="og:title" content="a"><meta property="og:description" content="b">
  <meta property="og:url" content="https://x.y/"><meta property="og:image" content="https://x.y/p.png">
  <h1>a</h1>${more}`;
const metadata = (pages) =>
  metadataProblems(new Map(Object.entries({ "/p.png": "", ...pages })));

test("pages with all their metadata have nothing wrong", () => {
  const more = '<script type="application/ld+json">{"a":1}</script>';
  assert.deepEqual(
    metadata({
      "/index.html": described({ more }),
      "/guide.html": described({ title: "Guide" }),
    }),
    [],
  );
});

test("a missing part, a missing preview picture and broken structured data are found", () => {
  const page = described();
  for (const broken of [
    page.replace("<title>Home</title>", ""),
    page.replace('name="description"', ""),
    page.replace('rel="canonical"', ""),
    page.replace('property="og:title"', ""),
    page.replace("/p.png", "/gone.png"),
    page.replace("<h1>", "<h2>"),
    described({ more: '<script type="application/ld+json">{</script>' }),
  ])
    assert.equal(metadata({ "/index.html": broken }).length, 1, broken);
});

test("two pages with the same title and description are found", () => {
  assert.equal(
    metadata({ "/index.html": described(), "/guide.html": described() }).length,
    2,
  );
});

test("a page kept out of search needs no address", () => {
  const page = described({ more: '<meta name="robots" content="noindex">' })
    .replace('rel="canonical"', "")
    .replace('property="og:url"', "");
  assert.deepEqual(metadata({ "/404.html": page }), []);
});
