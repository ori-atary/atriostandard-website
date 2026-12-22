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
//   description  the summary search engines and the docs overview show (default: the file's first paragraph)
//   allow    phrases the public-claims check should let through on this page, each one reviewed
//            (for example a sentence that says the guards are not "sandboxed")
//   tierOnly [from, to] text replacements made before the checks (for model names, see STANDARD below)
//   optional true for a doc that may not be in ATRIO yet: until the file exists, the build leaves its page
//            out (and says so in the log) instead of stopping
//   dropBanner true to leave out a README-style banner at the top of the file (the centred logo, title,
//            badges and link row), since the site gives the page its own title
//
// Images in a doc that are written as HTML (<img>, or <picture> with a dark-mode version) are shown on the
// page, and a dark-mode version follows the site's light and dark switch. Images stored in ATRIO are copied
// into the site at build time.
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
		[', with the reference model in brackets', ''],
		[' (Opus)', ''],
		[' (Fable)', ''],
		[' (Sonnet)', ''],
		[' (Haiku)', ''],
		['on Opus', 'on the strong tier'],
		['(model: sonnet', '(model: economical tier'],
		['(model: opus', '(model: strong tier'],
	],
	tierNote:
		'On this site, the model names that the file gives beside each tier are left out, and models are described by tier only (strong, deepest, economical), because the names change between releases. The repository file names the current reference models.',
};

/** The documentation section, in sidebar order. */
export const DOC_GROUPS = [
	{
		label: 'Background',
		items: [
			{
				// ATRIO's long README, kept whole after the short public README replaced it.
				src: 'docs/vision.md',
				title: 'Why I built this, and the principles in full',
				description: 'The long form of why ATRIO exists and how it works: why I built it, the organisation, the five principles in full, persistence and the known limitations.',
				dropBanner: true,
				optional: true,
				// The "Intelligence allocation" table's last column names the reference models; the site leaves
				// that column out, since the "Model tier" column already says each role's tier.
				tierOnly: [
					['| Reference model |', '|'],
					['| --------------- |', '|'],
					['| Opus            |', '|'],
					['| Fable           |', '|'],
					['| Sonnet          |', '|'],
				],
				tierNote:
					'On this site, the column that names the reference model for each tier is left out, because model names change between releases. The repository file names them.',
				// Known limitations: a sentence that says ATRIO does not claim this.
				allow: ['this does not establish guaranteed uninterrupted operation'],
			},
		],
	},
	{
		label: 'Facts and status',
		items: [
			{
				src: 'docs/facts.md',
				title: 'ATRIO: the facts',
				description: 'The short, exact facts about ATRIO: what it is, its version, prerequisites, install, platform status and limitations.',
				// One line names the model a trial ran on.
				tierOnly: [['on Opus 5.6', 'on the strong tier']],
				tierNote: 'On this site, a model name in it is replaced by its tier, because model names change between releases.',
			},
			{
				src: 'docs/adopting.md',
				title: 'Adopting ATRIO',
				description: 'How to install ATRIO, the status of each part, and where things live in the repository.',
			},
		],
	},
	{
		label: 'How the tools work',
		items: [
			{
				src: 'docs/merge-tool.md',
				description: "ATRIO's merge tool: when it accepts a branch into main, every way it refuses, and the formats of its records.",
			},
			{
				src: 'docs/seat-files.md',
				description: 'The seat file that names the session holding each role seat: its format, how a seat is claimed and locked, and its limits.',
			},
			{
				src: 'docs/path-classes.md',
				description: 'How ATRIO decides whether a repository path is governing, CEO-gated, code or docs, and the limits of that rule.',
			},
			{
				src: 'docs/gauge-failures.md',
				description: "ATRIO's context gauge: where its capacity figure comes from, and how a failure shows.",
			},
		],
	},
	{
		label: 'Moving over',
		items: [{ src: 'docs/migrating-to-atrio.md', title: 'Migrating from CEO Trio' }],
	},
];

/** The site address of a doc, under /docs/. */
export const docSlug = (item) => `docs/${item.slug ?? item.src.split('/').pop().replace(/\.md$/, '')}`;
