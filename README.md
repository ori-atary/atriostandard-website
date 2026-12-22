# atriostandard.com

The source of [atriostandard.com](https://atriostandard.com), the home of
[ATRIO](https://github.com/ori-atary/atrio), the Agentic Trio.

Built with [Astro Starlight](https://starlight.astro.build) and deployed to GitHub Pages.

## Where the content comes from

- **Written here:** the home page, Why ATRIO, How it works, the five principles, Platform support and
  limitations, and the Build log. Their text is taken from ATRIO's README of December 12, 2026, and each page says so. Two How it works pages, "The work cycle and the board" and "Briefs, messages and handoffs", and the parts of the others that their footers name, summarise the Standard as of a stated version: when the Standard changes those rules, update them by hand. The standard's version on Platform support and in the header is read from the Standard's heading at
  build time (`standard-version.mjs`), and the build stops if it cannot read it.
- **Synced from ATRIO at build time:** the Standard (`skills/atrio/STANDARD.md`), Getting started (the README's
  "Getting started" section, or "Quick start" in the short README) and the Documentation section (`/docs/`), which holds the ATRIO docs listed in
  `atrio-docs.mjs`. `scripts/sync-atrio.mjs` copies them on every build, and the site is rebuilt every day, so they
  follow the repository. These files are not committed here; change them in ATRIO.

The site only reads the ATRIO repository. It never writes to it.

## Adding a doc

1. Write the page in ATRIO's `docs/` folder, as usual.
2. Add one line for it to a group in `atrio-docs.mjs`, for example `{ src: 'docs/atrio-guard.md' },`. A new group
   is a new `{ label, items }` entry. The sidebar, the Documentation overview and search pick it up from there.
3. Open a pull request. Its build runs the public-claims check on the page.

A line can mark a doc `optional` when it is not in ATRIO yet: the build leaves its page out until the file
exists, then publishes it at the next build. Images that a doc writes as HTML (`<img>`, or `<picture>` with a
dark-mode version) show on the page and follow the site's light and dark switch; images stored in ATRIO are copied
into the site at build time. The other settings a line can take are listed at the top of `atrio-docs.mjs`.

From then on, edits to that file in ATRIO reach the site at the next daily build, or straight away with
**Actions > Build and deploy the site > Run workflow**. Every build's log ends with the ATRIO docs that are not on
the site yet. A page leaves the site when its line is taken out.

**The public-claims check.** Each synced page is checked for model names, real machine paths, other private
projects' names, and the claims ATRIO does not make ("cross-platform", "secure", "sandboxed", "guaranteed" and the
like). A page that fails stops the build with a message naming the file, the word and the fix, so the live site
stays as it was. When a hit is fine on review, such as a sentence saying the guards are not sandboxed, add that exact
phrase to the page's `allow` list.

## For search engines and language models

- `public/robots.txt` lets every page be crawled and points to the sitemap, which the build writes as
  `sitemap-index.xml` with every page.
- `/llms.txt` lists every page with its summary, after a short intro to ATRIO; `/llms-full.txt` holds every page as
  plain text. Both are built from the pages themselves (`src/pages/llms.txt.ts`, `src/pages/llms-full.txt.ts`), so
  they follow the site. The intro is in `src/llms.ts`; keep it to ATRIO's public facts.

## Content rules

- Platform status is stated exactly, as ATRIO's `docs/facts.md`, "Platforms", says it. The short form stands on the home
  page, Platform support, the Getting started box (`scripts/sync-atrio.mjs`) and `src/llms.ts`: change all four together.
- Planned work appears only under a section labelled as roadmap.
- No invented users, testimonials, benchmarks, savings figures or targets.
- Models are described by tier, not by name.

## Run it locally

Node 22 or later.

```sh
npm install
npm run dev      # syncs from ATRIO (clones it into .atrio the first time), then serves the site
npm run build    # the same sync, then a static build into dist/
```

Set `ATRIO_DIR` to use an ATRIO checkout you already have.

## Deploying

`.github/workflows/deploy.yml` builds every pull request, and builds and deploys every push to `main`, every day at
03:17 UTC (to pick up changes in ATRIO), and on demand from the Actions tab.
