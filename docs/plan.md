# Product page: build plan

**Goal:** the site in `docs/design.md`, built and tested locally, ready to go live after Matinee 1.0.
**Built with:** Astro 7, Tailwind 4, TypeScript, pnpm, Node's own test runner. **Built by** one session, in this order.

**Holds everywhere:** no JavaScript sent, nothing loaded from other sites, "gamepad" and never "Xbox-style", no
performance numbers, only claims the README or guide makes.

## 1. Texts and pictures: `scripts/content.mjs`, `scripts/texts.mjs`

`pnpm content` fills `src/matinee/` (git-ignored) before `dev` and `build`.

- Reads the latest release for the tag, the version and the setup's size, into `release.json`.
- Takes the files from that tag; from a branch with `MATINEE_REF`; or from a folder with `MATINEE_DIR`.
- `forSite(file, text, ref)` in `texts.mjs`: `../README.md` becomes `/`; other relative links go to GitHub at that ref; the
  changelog loses its commit links, and links to the old `mtfarkas/matinee` address go to the new one.
- Crops the 48 pixels of shadow from the screenshots.
- *Proof:* a missing or empty file ends it with an error that names the file, and the earlier `src/matinee/` stays.

## 2. Pages

- `Base.astro` (head, header, footer), `Ticket.astro`, `Figure.astro` (picture, letters, notes), `Text.astro` (long texts).
- `/`, `/guide`, `/changelog`, `/privacy`, `/license`, `/404`. Copy for Home from `docs/mockup.html`.
- *Proof:* looked at in light and dark at 375, 768 and 1440 pixels wide; every link and the ticket can be reached by keyboard.

## 3. `scripts/check-site.mjs`, run on `dist/`

- Every link inside the site leads to a page, and to an id on it when it has one.
- No page loads anything from another site, and none has a script.
- *Proof:* tests with a page that breaks each rule.

## 4. Workflows

- `checks.yml` on pull requests: types, formatting, tests, build, site check.
- `deploy.yml` on a push to `main` or by hand; skipped while the repo is private.
- `renovate.json` as in `mtfarkas-dev`.

## Easily missed

- GitHub answering "too many requests" for the release: the build stops with that message. In workflows it signs in with the
  workflow's own token.
- A wide table in the guide on a phone scrolls by itself, not the whole page.
- A guide heading that is renamed breaks a link from Home: the site check finds it.
- Windows' high contrast: the ticket's cut-outs and letters still read.
