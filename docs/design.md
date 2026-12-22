# Product page: design

Date: 2026-12-22. Status: approved by the owner. 

## Why

The owner may post about Matinee on Hacker News or somewhere similar. The page has to stand on its own then: within a few
seconds a visitor sees what Matinee is and why to pick it, can read more without leaving the site, and trusts the download.

**Goals**

- Built and polished now, live when 1.0 is out.
- Its own pages for the guide, changelog, privacy and license, not only links to GitHub.
- No text kept in two places by hand.

**Not goals**

- Direct installer links, and a rebuild by itself after a release. Both can be added later without changing the design.
- A blog, a contact form, a theme switch, translations, a search.

**It has failed if** it feels like an advertisement, promises something Matinee doesn't do, or needs care for every release
beyond one button.

## Approaches

| | For | Against |
|---|---|---|
| **Own repo that reads the Matinee repo's latest release (chosen)** | Private until launch, the root address, texts match the version people download | A rebuild after each release |
| A `website` folder in the Matinee repo | One pull request changes the app and its page | Public from the first day, address ends in `/matinee`, can describe unreleased features |
| Own repo with copied texts | Simplest to build | Two copies to keep the same by hand |

The owner chose its own repo. They also chose Astro.

## Pages

| Page | Address | Source |
|---|---|---|
| Home | `/` | written in the site |
| Guide | `/guide` | `docs/guide.md` |
| Changelog | `/changelog` | `CHANGELOG.md` |
| Privacy | `/privacy` | `PRIVACY.md` (new), and a section of the site's own |
| License | `/license` | `LICENSE` and `THIRD-PARTY-NOTICES.md` |
| Not found | `/404` | written in the site |

Every page has the same header (logo, Guide, Changelog, GitHub, Download) and footer (Privacy, License, Report a problem,
the version the texts come from, and the *Sol Levante* and TMDB credit as the README has it).

### Home

The owner picked the look from mockups: a ticket on top, and below it the app shown as in a good printed manual. The mockup
they approved is `docs/mockup.html` (its pictures are not kept with it). Its wording is the
starting copy.

```
 Matinee                              Guide  Changelog  GitHub
 ( A calm, fast player          :  Download      )
 ( for your own media server    :  for Windows   )    amber ticket; the stub is the download
 ( For Jellyfin, on Windows ... :  version, size )

 Home
 [ Home shot with letters A-D          ]   A  what it is
                                           B  ...
 ######## The player: full width on black, notes below ########

 A library          [ library shot, letters ]    notes
 From the sofa      [ keyboard shot, letters ]   notes

 Also                 skips intros · remembers tracks · reconnects · ...
 Before you install   Windows will warn you · never transcodes · Windows and Jellyfin only, for now
```

- **The ticket** is the only place with the theme: the logo's shape, with notches and a dotted tear line. The stub is one
  link, to `https://github.com/matinee-app/matinee/releases/latest`, so it always leads to the newest version. On a phone
  the stub sits below the rest.
- **The version and size** on the stub come from the latest release when the site is built.
- **The letters** are real text over the picture, and the notes beside it are a list that reads well without the picture.
  They sit at fixed places, so a retaken shot needs a look: do they still point at the right things?
- **Headings name what is shown.** No slogans.
- The Windows warning is explained plainly: why it appears and what to click. The limits are on the page, because this
  audience finds them anyway.
- Every claim is one the README or guide already makes. No performance numbers, no comparisons with other players.
- It says "gamepad", never "Xbox-style": the owner tested Switch and PlayStation controllers too.
- The movie page and "Who's watching?" shots aren't used.

### Look

- It must not look like the usual AI-made site: no gradients, glows, rows of icon cards, pill badges, fading in on scroll,
  centred headline over a big picture, or picture and text swapping sides.
- Matinee's own colours: the ticket's amber `#F2B54C`, and the app's light and dark greys from `Theme/Colors.axaml`. It
  follows the visitor's system.
- Headings in one narrow, sturdy typeface with a free license, served by the site itself. The mockup's Bahnschrift is
  Microsoft's and can't be. Barlow Condensed is the first candidate; the owner picks from two or three on the real page.
  Text is in the system's own font.
- The site crops the screenshots to the window, without the shadow the README's have, and gives them a thin outline.
- It works from a phone's width up, and with the keyboard alone.
- A link preview: title, description and a picture of the ticket.
- For search engines and assistants: structured data on Home, a sitemap, `robots.txt` that lets every crawler in, and
  `llms.txt`. No ratings or other claims that aren't on the page.

### The long texts

One plain reading layout, with a table of contents for the guide. In the texts:

- A link to `../README.md` goes to Home, and any other relative link goes to that file on GitHub.
- The changelog drops the commit hashes, which mean nothing to a visitor, and keeps the pull request links.
- Third-party notices sit under the license on the same page, with a heading of their own.

### Privacy

The app's part moves from the README into `PRIVACY.md` in the Matinee repo; the README keeps one sentence and a link. The
site adds its own section: no cookies, no analytics, nothing loaded from other sites, and GitHub hosts it, so GitHub sees
visitors' IP addresses, with a link to GitHub's privacy statement.

## How it gets the texts

A small script runs before `dev` and `build`. It finds the Matinee repo's latest release and downloads the texts above and the
screenshots it uses into a folder git ignores.

- A file that is missing or empty stops the build, so the live site stays as it was.
- A setting reads another branch or tag instead. Until 1.0 that is `claude/readme-1-0`, then `main` once the README pull
  request is merged. The published site always reads the latest release.
- The repo is public, so this needs no token of its own.

## Repo

`matinee-app/matinee-app.github.io`, private until launch. The setup follows the owner's `mtfarkas-dev`:

- Astro 7, Tailwind 4, TypeScript and pnpm; Prettier; weekend Renovate with the same rules. No Alpine. The pages send no
  JavaScript.
- **Checks** on pull requests, on Linux: types, formatting, build, and that every link inside the site leads somewhere.
- **Deploy** on a push to `main` or by hand ("Run workflow"), with GitHub's own Pages actions. It skips itself while the repo
  is private.

Before launch the site is seen with `pnpm dev`, also from a phone on the home network. The free plan serves no Pages from a
private repo, so there is no web address until then.

## Launch

1. Matinee 1.0 is released, with the README pull request, `PRIVACY.md` and the screenshots in it.
2. The site builds from that release, and the owner looks it over.
3. The repository variable `MATINEE_REF` is deleted, so the checks read the release too.
4. The owner makes the repo public and sets Pages to deploy from GitHub Actions. "Run workflow" puts it live.
5. What a private repo on the free plan can't have is turned on, as in the Matinee repo: the `main` ruleset (pull requests
   only, squash, the `ci` check required), auto-merge, secret scanning with push protection, and private vulnerability
   reports. The ruleset can be copied:

   ```
   gh api repos/matinee-app/matinee/rulesets/28330761 -q '{name,target,enforcement,conditions,rules,bypass_actors}' |
     gh api repos/matinee-app/matinee-app.github.io/rulesets --input -
   ```

6. The Matinee repo's website field and README link to it.

After that, each Matinee release needs one "Run workflow". Forgetting it leaves the guide, the changelog and the
version on the ticket behind; the download is still right.

**Later:** the Matinee release starts the site's deploy (one token, kept in the Matinee repo), and the stub links the
installer itself. Worth doing soon after launch, since the ticket shows the version.

## What to prove

- A missing source file stops the build.
- Links inside the site work, those within the guide included.
- The built pages load nothing from another site and set no cookies.
- The pages read well at phone, tablet and desktop widths, in both themes.

## Calls made for the owner

- The site's own code is MIT, as `mtfarkas-dev`'s is. The texts keep Matinee's license.
- The guide is one long page, as on GitHub, not split up.
- `PRIVACY.md` goes into the open README pull request, since both should land with 1.0.
