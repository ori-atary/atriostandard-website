# atriostandard.com

The source of [atriostandard.com](https://atriostandard.com), the home of
[ATRIO](https://github.com/ori-atary/atrio), the Agentic Trio.

Built with [Astro Starlight](https://starlight.astro.build) and deployed to GitHub Pages.

## Where the content comes from

- **Written here:** the home page, Why ATRIO, How it works, the five principles, Platform support and
  limitations, and the Build log. Their text is taken from ATRIO's README of December 12, 2026, and each page says so.
- **Synced from ATRIO at build time:** the Standard (`skills/atrio/STANDARD.md`), Getting started (the README's
  "Getting started" section) and the reference pages under `docs/`. `scripts/sync-atrio.mjs` copies them on every
  build, so they never drift from the repository. These files are not committed here; change them in ATRIO.

The site only reads the ATRIO repository. It never writes to it.

## Content rules

- Platform status is stated exactly: Windows 11 is the only proven platform; Linux (WSL) has passing installer tests
  only; macOS is untested.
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

`.github/workflows/deploy.yml` builds every pull request, and builds and deploys every push to `main` once GitHub
Pages is set to deploy from GitHub Actions.
