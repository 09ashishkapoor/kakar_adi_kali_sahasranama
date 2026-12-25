# Kakar Adi Sahasranama Website

The **Kakar Adi Kali Sahasranama** — the 1,000-name devotional text to Maa Kali —
presented as a browsable, searchable website. Each entry carries Devanagari,
IAST, alternate transliterations, a one-line meaning, and a three-part
elaboration.

## Contents

| Path | What it is |
|---|---|
| `src/` | Astro pages, components, styles, the parser and the committed JSON build input |
| `scripts/check-links.mjs` | Post-build guard: broken links and forbidden file types |
| `scripts/post-build.mjs` | Writes the script policy and the offline service worker into `dist/` |
| `scripts/share-images.mjs` | Draws the preview picture for each name page |
| `tests/` | Browser tests: pages, headers, theme, search, recitation, saved names and offline reading |
| `scripts/build-data.mjs` | Exports `output_names/` to `src/data/names.json` |
| `scripts/check-data.mjs` | Fails if the JSON snapshot drifts from the Markdown |
| `src/data/names.json` | 1,000 parsed entries; committed, public, and read by the build |
| `design.md` | The design system — The Pothi, adapted for this text |
| `techstack.md` | Stack, routes, search, SEO and publishing decisions |
| `domain-seo.md` | Domain research: competitors, keywords, which domain to buy and why |
| `public/img/` | Deity plate, Open Graph card and icons |
| `assets/source/` | Original deity photograph. Not shipped |
| `output_names/` | 1,000 Markdown book-manuscript entries, `NNNN-slug.md`. Exported to `src/data/names.json`; local only — git-ignored, not in history. |
| `all_1000_meanings.txt` | One-line meaning per name. Local-only; not committed. |
| `AGENTS.md` | Project rules, current state and decision log for AI agents. |

## Status

Live at [kakaradikalisahasranama.com](https://kakaradikalisahasranama.com);
`www` 301s to the apex and HSTS is enabled. `npm run dev` serves it locally;
`npm run build` produces 1,060 static pages in `dist/`; `npm run check` verifies
the JSON snapshot, links and file types, and `npm test` runs the browser tests.
GitHub Actions runs both on every push. The deploy is Git integration: a push
to `main` builds `dist/`, and publishing still needs the owner's approval each
time.

## License

- **Code** — Astro templates, CSS, JavaScript and build scripts: **MIT**, see [`LICENSE`](LICENSE).
- **Content** — the 1,000 name entries, meanings, elaborations, guide pages, JSON data and PDF: **CC BY-SA 4.0**, see [`CONTENT-LICENSE.md`](CONTENT-LICENSE.md).
- **Photographs and third-party images** are excluded and remain with their credited owners; see the [Colophon](https://kakaradikalisahasranama.com/colophon/).

The Markdown manuscript in `output_names/` is not part of this repository.
