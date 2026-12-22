# Matinee's website

The site of [Matinee](https://github.com/matinee-app/matinee), at https://matinee-app.github.io. Astro, Tailwind and no
JavaScript on the pages.

The guide, changelog, privacy policy, license and screenshots aren't kept here. `scripts/content.mjs` takes them from the
Matinee repo's latest release before each build. Change them there.

```
pnpm install
pnpm dev            # http://localhost:4321
pnpm build && pnpm check:site
```

- `MATINEE_REF=main pnpm dev` takes the texts from a branch or tag, `MATINEE_DIR=../matinee pnpm dev` from a checkout.
- **After a Matinee release:** Actions → Deploy → Run workflow.
- **After new screenshots:** check in `src/pages/index.astro` that the letters still point at the right things.
- **Search and assistants:** `src/site.ts` holds the facts that Home, `/llms.txt` and the structured data share. Each page sets
  its own title and description, and `pnpm check:site` fails when one is missing.
- `public/preview.png` is the picture other sites show for a link: the top of Home at 1200 × 630,
  without the version and size, which would go out of date.

The code is under the [MIT license](LICENSE). The texts and pictures from the Matinee repo keep theirs.
