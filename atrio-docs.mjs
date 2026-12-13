// The documentation the site takes from the ATRIO repository.
//
// Every build reads these files straight from github.com/ori-atary/atrio (read only) and turns
// each one into a page under /docs/, with its place in the sidebar and in search. A scheduled
// build runs every day, so a change to a listed file in ATRIO reaches the site without any
// change here.
//
// To publish another ATRIO doc, add one line to a group below, for example
//   { src: 'docs/atrio-guard.md' },
// and open a pull request. Each line is a decision to publish that file, so nothing in ATRIO's
// docs/ folder goes public by itself: the build log lists the ATRIO docs that are not on the site.
//
// Each line can also set:
//   slug     the page's address under /docs/ (default: the file name, without .md)
//   title    the page title (default: the file's first "# " heading)
//   allow    phrases the public-claims check should let through on this page, each one reviewed
//            (for example a sentence that says the guards are not "sandboxed")
//   tierOnly [from, to] text replacements made before the checks (for model names, see STANDARD below)
//
// Before a page is written, the build checks it against the public-claims rules (model names,
// machine paths, private project names, and the claims ATRIO does not make). A page that fails
// stops the build with a message that names the file, the word and what to do, so the live site
// stays as it was until it is fixed.

export const ATRIO_REPO = 'https://github.com/ori-atary/atrio';

/** The Standard has its own page at /standard/, outside the docs groups. */
export const STANDARD = {
	src: 'skills/atrio/STANDARD.md',
	route: 'standard',
	title: 'The ATRIO Standard',
	description: 'The canonical ATRIO operating standard: the organisation, its authority, its process and its recovery mechanisms.',
	// The site describes models by tier, never by name, because the names change between releases.
	tierOnly: [
		[' (Opus)', ''],
		[' (Fable)', ''],
		[' (Sonnet)', ''],
		[' (Haiku)', ''],
		['on Opus', 'on the strong tier'],
		['(model: sonnet)', '(model: economical tier)'],
		['(model: opus)', '(model: strong tier)'],
	],
	tierNote:
		'On this site, the model names that the file gives beside each tier are left out, and models are described by tier only (strong, deepest, economical), because the names change between releases. The repository file names the current reference models.',
};

/** The documentation section, in sidebar order. */
export const DOC_GROUPS = [
	{
		label: 'Facts and status',
		items: [
			{ src: 'docs/facts.md', title: 'ATRIO: the facts' },
			{ src: 'docs/adopting.md', title: 'Adopting ATRIO' },
		],
	},
	{
		label: 'How the tools work',
		items: [
			{ src: 'docs/merge-tool.md' },
			{ src: 'docs/seat-files.md' },
			{ src: 'docs/path-classes.md' },
			{ src: 'docs/gauge-failures.md' },
		],
	},
	{
		label: 'Moving over',
		items: [{ src: 'docs/migrating-to-atrio.md', title: 'Migrating from CEO Trio' }],
	},
];

/** The site address of a doc, under /docs/. */
export const docSlug = (item) => `docs/${item.slug ?? item.src.split('/').pop().replace(/\.md$/, '')}`;
