// The "Install as a plugin" page, kept off the site until ATRIO's plugin is real.
//
// ATRIO has no plugin today, and ATRIO's public facts say so (docs/facts.md, "Install"). So the page's source sits in
// src/launch/install-plugin.mdx, where Astro never builds it, and the sync step copies it into the site only when
// PLUGIN.live below is true. While it is false, the page has no address, no sidebar entry, no search entry and no
// line in llms.txt.
//
// To see the page before launch, on your own machine only:
//   ATRIO_PLUGIN_PAGE=preview npm run dev
// The preview shows a banner and a list of every value still marked tbc(). Never set this in the workflow.
//
// On launch day, in one pull request:
//   1. Replace every tbc(value, note) below with the confirmed plain value (or null where the page says a section can
//      be left out). The build stops while any tbc() is left and PLUGIN.live is true.
//   2. Set live: true.
//   3. Change the lines that say there is no plugin: src/content/docs/platform-support.mdx ("Planned" list and
//      "Being worked on now") and src/llms.ts (the Install fact and the Roadmap line). The build stops while either
//      still says there is no plugin and PLUGIN.live is true.
//   4. Check that ATRIO's docs/facts.md, "Install", describes the plugin: the page links there for the exact facts.
//
// The sync step runs the same public-claims check on this page as on the pages taken from ATRIO.

/** A value nobody has confirmed yet, with what has to be settled. The build refuses one when the page is live. */
export const tbc = (value, note) => ({ tbc: true, value, note });

/** The plain value of a field, confirmed or not. */
export const v = (field) => (field && typeof field === 'object' && 'tbc' in field ? field.value : field);

export const PLUGIN = {
	/** false keeps the page out of the site. Set it to true on launch day, after every tbc() below is settled. */
	live: false,

	/** The plugin's `name` in plugin.json. Its skills are typed as /<name>:<skill>. */
	name: tbc('atrio', 'The name passed the local name rules; only the developer portal\'s Validate shows whether it is free.'),

	/** The plugin's folder in the ATRIO repository. */
	folder: tbc('plugins/claude-code', 'Fixed by the CTO before the first portal save (v3 directory-plugin request, item 1).'),

	/** The entry skill, typed as /<name>:<entrySkill>. */
	entrySkill: tbc('atrio', 'Plugin skills are typed with the plugin name in front. Whether the bare /atrio also works was not checked.'),

	/** The plugin's page in Anthropic's directory on claude.ai. null leaves the link out. */
	directoryUrl: tbc(null, 'The listing\'s address exists only once the directory publishes it.'),

	/**
	 * ATRIO's own marketplace in the ATRIO repository, so Claude Code can install the plugin without the directory.
	 * null leaves that section out. Its name is the `name` field of .claude-plugin/marketplace.json.
	 */
	ownMarketplace: tbc(
		{ source: 'ori-atary/atrio', name: 'atrio' },
		'Undecided: launch plan item 7 (a self-hosted marketplace as the launch-day fallback). Set null if there is none.',
	),

	/** The lowest Claude Code version the plugin is supported on. */
	claudeCodeVersion: tbc('2.1.340', 'Today\'s prerequisite for install.py (docs/facts.md). Confirm for the plugin.'),

	/** Where the plugin is known to work, in the words of docs/facts.md, "Platforms", on launch day. */
	platforms: tbc(
		'Windows 11 is the only platform with full tests and real use. On Linux in WSL the installer and its tests pass, but no role has been run there yet. macOS is untested.',
		'Copy the support matrix from docs/facts.md on launch day, in its own words.',
	),

	/** Where the profile lives after a plugin install (v3 request, item 3, open question 2). */
	profileLocation: tbc(
		'in your Claude Code config folder',
		'Open: inside the project, in the plugin\'s data folder, or in the Claude Code config folder. The CTO decides.',
	),

	/** What someone who used install.py does to move to the plugin (v3 request, item 3.4). null leaves it out. */
	migration: tbc(
		'Run install.py with --uninstall first, then install the plugin, so you do not have the skills twice.',
		'Not designed yet (v3 request, item 3.4). Replace with the CTO\'s supported path.',
	),

	/**
	 * The "What ATRIO runs, writes and sends" section is the site's copy of the same section in the plugin's README.
	 * Set to true once the two have been compared line by line.
	 */
	disclosureChecked: tbc(false, 'Compare the section with the plugin README\'s "What ATRIO runs, writes and sends" (v3 request, item 4).'),
};

/** Every field still marked tbc(), as [field, note]. */
export function unconfirmed() {
	return Object.entries(PLUGIN)
		.filter(([, field]) => field && typeof field === 'object' && 'tbc' in field)
		.map(([key, field]) => [key, field.note]);
}

/** The page is in the build when it is live, or in a local preview. */
export const pluginPageMode = () => (PLUGIN.live ? 'live' : process.env.ATRIO_PLUGIN_PAGE === 'preview' ? 'preview' : 'off');
