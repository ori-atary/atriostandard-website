// Shared by /llms.txt and /llms-full.txt: the site's pages, in the sidebar's order, with their addresses.
// The intro keeps to ATRIO's public facts (docs/facts.md in the ATRIO repository) and to the site's
// content rules: platform status stated exactly, plans only under a roadmap heading, models by tier.
import { getCollection, type CollectionEntry } from 'astro:content';
import { DOC_GROUPS, docSlug } from '../atrio-docs.mjs';
import { standardVersionNumber, releaseVersionNumber } from '../standard-version.mjs';

export type Page = { entry: CollectionEntry<'docs'>; url: string; section: string };

/** Sections in sidebar order; each page goes in the first section whose test matches its id. */
const SECTIONS: [string, (id: string) => boolean][] = [
	['Start here', (id) => ['index', 'why', 'getting-started', 'install-plugin', 'platform-support'].includes(id)],
	['How it works', (id) => id.startsWith('how-it-works/')],
	['The five principles', (id) => id === 'principles' || id.startsWith('principles/')],
	['The Standard', (id) => id === 'standard'],
	['Documentation', (id) => id === 'docs' || id.startsWith('docs/')],
	['Build log', (id) => id.startsWith('build-log')],
];

/** The order inside a section: the docs follow atrio-docs.mjs; the rest follow this list. */
const ORDER = [
	'index', 'why', 'getting-started', 'install-plugin', 'platform-support',
	'how-it-works/organisation', 'how-it-works/work-and-review', 'how-it-works/work-cycle', 'how-it-works/handoffs',
	'how-it-works/persistence', 'how-it-works/governance',
	'principles', 'principles/autonomous-in-execution', 'principles/persistent-organisation',
	'principles/policy-and-mechanism', 'principles/reality-wins', 'principles/meaningful-involvement',
	'standard', 'docs', ...DOC_GROUPS.flatMap((g) => g.items.map(docSlug)),
];

export async function sitePages(site: URL): Promise<Page[]> {
	const base = import.meta.env.BASE_URL.replace(/\/$/, '');
	const entries = await getCollection('docs');
	const rank = (id: string) => (ORDER.includes(id) ? ORDER.indexOf(id) : ORDER.length);
	return SECTIONS.flatMap(([section, test]) =>
		entries
			.filter((e) => test(e.id))
			.sort((a, b) => rank(a.id) - rank(b.id) || a.id.localeCompare(b.id))
			.map((entry) => ({
				entry,
				section,
				url: new URL(`${base}/${entry.id === 'index' ? '' : entry.id + '/'}`, site).href,
			})),
	);
}

// The versions are read from the ATRIO checkout at build time (standard-version.mjs), so they need no edit here.
export const INTRO = `# ATRIO

> Agents write the code. You keep the decisions. ATRIO gives Claude Code a persistent CTO, Architect and Team Lead, so you lead an engineering org instead of babysitting sessions.

ATRIO, the Agentic Trio, is an open-source operating standard and the tools that run it on Claude Code. One human, the CEO, sets intent and makes the key decisions. Three persistent leadership roles (a CTO, an Architect and a Team Lead) keep state files of their decisions, work in progress and open issues, plan and review the work, and hand it to short-lived workers. Persistent leadership, recoverable context, and you keep the wheel. ATRIO is licensed under Apache-2.0 and is an experimental project.

Facts to keep exact when describing ATRIO:

- Platforms: Windows 11 is the only platform with full tests, real use and a signed role cycle. On Linux, the test suite passes in ATRIO's public check on Ubuntu since December 20, 2026, and an outside review ran the installer and the suite; no role has run on Linux yet. macOS is untested.
- Releases: the newest release is v${releaseVersionNumber()}; its notes are skills/atrio/RELEASE.md in the repository. The operating standard is version ${standardVersionNumber()}.
- Install: clone the repository and run its installer; the steps are on the Getting started page and in the repository's docs/facts.md. There is no plugin yet.
- Persistence: in the tested cases, the roles keep their knowledge across context compaction. There is a known gap after a session is resumed, and a fix is being worked on.
- Guards: they stop drift and accidents. They are not a security boundary or a sandbox.
- Cost: token budgets are a policy. No token savings have been measured yet.
- Evidence: there are no outside adopters, testimonials or benchmarks yet. ATRIO is built with ATRIO.
- Models are described by tier (strong, deepest, economical), not by name.

Roadmap (planned, not built): Linux and macOS end to end with a public support matrix, a Claude Code plugin, a benchmark, several team leads, a canon of principles per role, and later support for Codex and OpenCode.

- Repository: https://github.com/ori-atary/atrio
- Website: https://atriostandard.com/
`;
