// Fills src/matinee/ with the texts and screenshots of the Matinee repo's latest release, so nothing is kept in two places.
// MATINEE_REF takes them from a branch or tag instead, MATINEE_DIR from a checkout on this computer.
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import sharp from "sharp";
import { forSite } from "./texts.mjs";

const TEXTS = [
  "docs/guide.md",
  "CHANGELOG.md",
  "PRIVACY.md",
  "LICENSE",
  "THIRD-PARTY-NOTICES.md",
];
const SHOTS = ["home", "player", "library", "keyboard"].map(
  (name) => `docs/screenshots/${name}.png`,
);
const SHADOW = 48; // pixels around the window in each screenshot (build/screenshots/shots.py, MARGIN)
const OUT = "src/matinee";
const { MATINEE_DIR, MATINEE_REF, GITHUB_TOKEN } = process.env;

async function get(url, headers = {}) {
  const reply = await fetch(url, {
    headers,
    signal: AbortSignal.timeout(60_000),
  });
  if (!reply.ok) throw new Error(`${url}: ${reply.status} ${reply.statusText}`);
  return reply;
}

async function latestRelease() {
  const headers = {
    "User-Agent": "matinee-site",
    ...(GITHUB_TOKEN && { Authorization: `Bearer ${GITHUB_TOKEN}` }),
  };
  const release = await (
    await get(
      "https://api.github.com/repos/matinee-app/matinee/releases/latest",
      headers,
    )
  ).json();
  const setup = release.assets.find((asset) =>
    asset.name.endsWith("-setup.exe"),
  );
  if (!setup) throw new Error(`${release.tag_name} has no setup exe`);
  return {
    tag: release.tag_name,
    version: release.tag_name.replace(/^v/, ""),
    size: setup.size,
    date: release.published_at.slice(0, 10),
  };
}

async function read(file, ref) {
  const bytes = MATINEE_DIR
    ? await readFile(join(MATINEE_DIR, file))
    : Buffer.from(
        await (
          await get(
            `https://raw.githubusercontent.com/matinee-app/matinee/${ref}/${file}`,
          )
        ).arrayBuffer(),
      );
  if (!bytes.toString("latin1").trim()) throw new Error(`${file} is empty`);
  return bytes;
}

/** The window alone. */
async function crop(png) {
  const { width, height } = await sharp(png).metadata();
  return sharp(png)
    .extract({
      left: SHADOW,
      top: SHADOW,
      width: width - 2 * SHADOW,
      height: height - 2 * SHADOW,
    })
    .png()
    .toBuffer();
}

async function main() {
  const { tag, version, size, date } = await latestRelease();
  const ref = MATINEE_REF || tag;
  const next = `${OUT}.new`; // swapped in whole, so a failure leaves what was there
  await rm(next, { recursive: true, force: true });
  await Promise.all([
    ...TEXTS.map(async (file) =>
      save(
        join(next, file),
        forSite(file, (await read(file, ref)).toString("utf8"), ref),
      ),
    ),
    ...SHOTS.map(async (file) =>
      save(join(next, file), await crop(await read(file, ref))),
    ),
    save(join(next, "release.json"), JSON.stringify({ version, size, date })),
  ]);
  await rm(OUT, { recursive: true, force: true });
  await rename(next, OUT);
  console.log(`Matinee ${version}, texts from ${MATINEE_DIR || ref}`);
}

async function save(path, content) {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, content);
}

main().catch((error) => {
  console.error(
    `The texts of the Matinee repo could not be read. ${error.message}`,
  );
  process.exit(1);
});
