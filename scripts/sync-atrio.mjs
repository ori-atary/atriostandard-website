// Copies the Standard and the documentation pages (listed in atrio-docs.mjs) from the ATRIO
// repository into the site at build time,
// so they never drift from the repository.
// It only reads the ATRIO repository; it never writes to it.
//
// Where the ATRIO checkout comes from:
//   - ATRIO_DIR, if set (the GitHub Actions workflow checks ATRIO out into .atrio);
//   - otherwise ./.atrio, cloned shallow from GitHub the first time.

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { ATRIO_REPO as REPO, STANDARD, DOC_GROUPS, docSlug } from '../atrio-docs.mjs';
import { PLUGIN, v, unconfirmed, pluginPageMode } from '../launch.mjs';

const DOCS = path.resolve('src/content/docs');
const atrioDir = path.resolve(process.env.ATRIO_DIR ?? '.atrio');
/** The generated documentation section. It is emptied and rebuilt on every sync. */
const DOCS_SECTION = path.join(DOCS, 'docs');
/** Images the synced pages show, copied from the ATRIO checkout on every sync (not committed). */
const ASSETS = path.resolve('public/atrio-files');
const ASSETS_URL = 'atrio-files';

/** Each synced page: its file in ATRIO, its route on the site, and its settings (see atrio-docs.mjs). */
const PAGES = [
	STANDARD,
	...DOC_GROUPS.flatMap((group, g) =>
		group.items.map((item, i) => ({ ...item, route: docSlug(item), group: group.label, order: g * 100 + i + 1 })),
	),
];

/**
 * Pages taken from one section of ATRIO's README. Until ATRIO has its public facts page,
 * the README is the one source to quote for install steps, so they are never hard-coded here.
 */
const README_SECTIONS = [
	{
		// The first of these headings that the README has: the long README called the section
		// "Getting started", the short public README calls it "Quick start".
		headings: ['Getting started', 'Quick start'],
		route: 'getting-started',
		title: 'Getting started',
		description: 'Install ATRIO, set up your installation profile, establish your first Trio and give your CTO a first request.',
		before: [
			':::caution[Platform support today]',
			'Windows 11 is the only system ATRIO is used on today. On Linux and macOS, the test suite passes in ATRIO\'s public check (on Ubuntu since December 20, 2026, and on macOS since December 21), and no role window has been open on either. The hand-over that v2.7.2 and v2.8 share has passed every check of a live run on Linux in WSL 2 only, in one headless session; two such runs on Windows 11 did not pass every check. See [Platform support and limitations](../platform-support/).',
			':::',
			'',
		].join('\n'),
	},
];

/** The first of the given level-2 headings that the README has, outside code blocks. */
function pickHeading(readme, headings) {
	let inFence = false;
	const present = [];
	for (const line of readme.split('\n')) {
		if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
		if (!inFence && /^## /.test(line)) present.push(line.slice(3).trim().toLowerCase());
	}
	const heading = headings.find((h) => present.includes(h.toLowerCase()));
	if (!heading) {
		const names = headings.map((h) => `"## ${h}"`).join(' or ');
		throw new Error(`The ATRIO README has no ${names} section any more. Update README_SECTIONS in scripts/sync-atrio.mjs.`);
	}
	return heading;
}

/** The text under a level-2 heading of the README, up to the next level-2 heading, with its sub-headings promoted. */
function readmeSection(readme, heading) {
	const lines = readme.split('\n');
	let inFence = false;
	let start = -1;
	let end = lines.length;
	for (let i = 0; i < lines.length; i++) {
		if (/^\s*(```|~~~)/.test(lines[i])) inFence = !inFence;
		if (inFence || !/^## /.test(lines[i])) continue;
		if (start === -1 && lines[i].slice(3).trim().toLowerCase() === heading.toLowerCase()) start = i + 1;
		else if (start !== -1) {
			end = i;
			break;
		}
	}
	if (start === -1) throw new Error(`The ATRIO README has no "## ${heading}" section any more. Update README_SECTIONS in scripts/sync-atrio.mjs.`);
	inFence = false;
	return lines
		.slice(start, end)
		.map((line) => {
			if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
			return !inFence && /^### /.test(line) ? line.slice(1) : line;
		})
		.join('\n')
		.trim();
}

/**
 * The public-claims rules from ATRIO's CTO, checked on every page the site takes from ATRIO.
 * Each rule: what it catches, and what to do about a hit.
 */
const RULES = [
	{
		re: /\b(Opus|Sonnet|Haiku|Fable)\b/i,
		why: 'The site describes models by tier only (strong, deepest, economical). Add a tierOnly replacement for this page in atrio-docs.mjs',
	},
	{
		re: /\b(Taffine|Mayassist)\b/i,
		why: 'The site names no other private project. Take the page off the site in atrio-docs.mjs, or change the file in ATRIO',
	},
	{
		re: /[A-Za-z]:\\(Users|Documents and Settings)\\|\/Users\/[A-Za-z]|\/home\/(?!user\/)[A-Za-z]/,
		why: 'The site shows no real machine paths. Change the file in ATRIO, or, if this is a made-up example path, add it to this page\'s allow list in atrio-docs.mjs',
	},
	{
		re: /cross[- ]platform|works everywhere|macOS(?: is)? supported|\bsecure\b|\bsandboxed\b|enforced isolation|\bguaranteed\b|never loses context/i,
		why: 'ATRIO does not make this claim in public. If the page says the opposite (for example "not sandboxed"), add the exact phrase to this page\'s allow list in atrio-docs.mjs; otherwise change the file in ATRIO',
	},
];

/** Stop the build when a page breaks a public-claims rule, unless the exact phrase was reviewed and allowed. */
function checkPublicRules(text, where, allow = []) {
	let rest = text;
	for (const phrase of allow) rest = rest.split(phrase).join('');
	for (const rule of RULES) {
		const hit = rest.match(rule.re);
		if (!hit) continue;
		const line = rest.slice(0, hit.index).split('\n').length;
		throw new Error(`${where}, near line ${line}, has "${hit[0]}". ${rule.why}.`);
	}
}

function ensureCheckout() {
	if (fs.existsSync(path.join(atrioDir, 'README.md'))) return;
	if (process.env.ATRIO_DIR) {
		throw new Error(`ATRIO_DIR is set to ${atrioDir}, but no ATRIO checkout is there.`);
	}
	console.log(`[sync-atrio] cloning ${REPO} into ${atrioDir}`);
	execFileSync('git', ['clone', '--depth', '1', `${REPO}.git`, atrioDir], { stdio: 'inherit' });
}

/** Escape a bare "<" (as in "<role>") outside code, so Markdown does not read it as an HTML tag. */
function escapeOutsideCode(markdown) {
	let inFence = false;
	return markdown
		.split('\n')
		.map((line) => {
			if (/^\s*(```|~~~)/.test(line)) {
				inFence = !inFence;
				return line;
			}
			if (inFence) return line;
			return line
				.split(/(`[^`]*`)/)
				.map((part, i) => (i % 2 === 1 ? part : part.replace(/<(?=[A-Za-z/.])/g, '&lt;')))
				.join('');
		})
		.join('\n');
}

/** Relative link from one site route to another, so links work under any base path. */
function relativeRoute(fromRoute, toRoute, hash = '') {
	const fromDir = fromRoute.split('/'); // a page at /a/b/ lives "inside" b
	const rel = path.posix.relative(`/${fromDir.join('/')}/`, `/${toRoute}/`) || '.';
	return `${rel}/${hash}`;
}

/** Point relative links at the synced page when there is one, otherwise at the file on GitHub. */
function rewriteLinks(markdown, page) {
	const byFile = new Map(PAGES.map((p) => [p.src, p.route]));
	byFile.set('README.md', ''); // the README itself has no page; it links to GitHub below
	return markdown.replace(/\]\((?!https?:|mailto:|#)([^)\s]+)\)/g, (match, target) => {
		const [file, hash = ''] = target.split('#');
		const resolved = path.posix.normalize(path.posix.join(path.posix.dirname(page.src), file));
		const anchor = hash ? `#${hash}` : '';
		if (byFile.get(resolved)) return `](${relativeRoute(page.route, byFile.get(resolved), anchor)})`;
		return `](${REPO}/blob/main/${resolved}${anchor})`;
	});
}

/**
 * The README-style banner at the top of a file (the centred logo, title, badges and link row) is left out
 * on pages that set dropBanner, because the site gives the page its own title and header.
 */
function dropBanner(markdown) {
	return markdown.replace(/^<(p|h1) align="center">[\s\S]*?<\/\1>\n*/gm, '');
}

/** Copy a file from the ATRIO checkout into the site and return its address, relative to the page. */
function siteAsset(page, file) {
	const from = path.join(atrioDir, file);
	if (!fs.existsSync(from)) throw new Error(`${page.src} shows ${file}, which is not in the ATRIO repository.`);
	const to = path.join(ASSETS, file);
	fs.mkdirSync(path.dirname(to), { recursive: true });
	fs.copyFileSync(from, to);
	return `${'../'.repeat(page.route.split('/').length)}${ASSETS_URL}/${file}`;
}

/**
 * Images written as HTML. Outside code, Markdown here escapes HTML tags, so these are swapped for tokens
 * and put back as HTML after the escaping. A <picture> with a dark-mode source becomes two images that
 * follow the site's own light and dark switch. An image with a relative address is copied into the site.
 */
function htmlImages(markdown, page) {
	const html = [];
	const keep = (h) => `ATRIOHTML${html.push(h) - 1}END`;
	const attr = (tag, name) => tag.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1];
	const src = (address) => {
		if (/^https:\/\//.test(address)) return address;
		return siteAsset(page, path.posix.normalize(path.posix.join(path.posix.dirname(page.src), address)));
	};
	const img = (tag, cls) => {
		const width = attr(tag, 'width');
		const height = attr(tag, 'height');
		const size = width && height ? ` width="${width}" height="${height}"` : '';
		return `<img${cls ? ` class="${cls}"` : ''} src="${src(attr(tag, 'src'))}" alt="${attr(tag, 'alt') ?? ''}"${size} />`;
	};
	let out = markdown.replace(/<picture>\s*(<source[^>]*>)\s*(<img[^>]*>)\s*<\/picture>/g, (whole, source, image) => {
		if (!/prefers-color-scheme:\s*dark/.test(source)) return keep(img(image));
		const dark = image.replace(/\bsrc="[^"]*"/, `src="${attr(source, 'srcset')}"`);
		return keep(`<span class="atrio-themed-image">${img(image, 'dark:sl-hidden')}${img(dark, 'light:sl-hidden')}</span>`);
	});
	out = out.replace(/^<img\b[^>]*>$/gm, (image) => keep(img(image)));
	return { markdown: out, restore: (text) => text.replace(/ATRIOHTML(\d+)END/g, (m, i) => html[Number(i)]) };
}

function frontMatter(page) {
	const q = (s) => JSON.stringify(s);
	const lines = ['---', `title: ${q(page.title)}`];
	if (page.description) lines.push(`description: ${q(page.description.replace(/`/g, ''))}`);
	lines.push('---', '');
	return lines.join('\n');
}

/** The first paragraph of a page as plain text, for its description and the docs overview. */
function firstSentences(markdown) {
	const para = markdown
		.split(/\n\s*\n/)
		.map((p) => p.trim())
		.find((p) => p && !/^(#|```|~~~|\||>|-|\*|\d+\.|:::)/.test(p));
	if (!para) return '';
	// Links become their text and bold or italic stars go; inline code keeps its backticks.
	const plain = para
		.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
		.replace(/\*+/g, '')
		.replace(/\s+/g, ' ')
		.trim();
	if (plain.length <= 200) return plain;
	const cut = plain.slice(0, 200);
	const stop = cut.lastIndexOf('. ');
	return stop > 80 ? cut.slice(0, stop + 1) : cut.replace(/\s+\S*$/, '') + '…';
}

ensureCheckout();
const commit = execFileSync('git', ['-C', atrioDir, 'rev-parse', 'HEAD']).toString().trim();

// The docs section is rebuilt from scratch, so a line taken out of atrio-docs.mjs takes its page off the site.
fs.rmSync(DOCS_SECTION, { recursive: true, force: true });
fs.rmSync(ASSETS, { recursive: true, force: true });

const written = [];
for (const page of PAGES) {
	if (page.optional && !fs.existsSync(path.join(atrioDir, page.src))) {
		console.log(`[sync-atrio] ${page.src} is not in ATRIO yet, so its page is left out until it is (optional in atrio-docs.mjs)`);
		continue;
	}
	const source = fs.readFileSync(path.join(atrioDir, page.src), 'utf8').replace(/\r\n/g, '\n');
	const heading = source.match(/^#\s+(.*)$/m)?.[1]?.trim();
	// The site shows the title from front matter, so the file's own first heading is dropped.
	let body = source.replace(/^#\s+.*\n+/, '');
	if (page.dropBanner) body = dropBanner(body);
	for (const [from, to] of page.tierOnly ?? []) body = body.split(from).join(to);
	const title = page.title ?? heading ?? page.src;
	checkPublicRules(`${title}\n${body}`, page.src, page.allow);
	const description = page.description ?? firstSentences(body);
	const notice = [
		':::note[From the ATRIO repository]',
		`This page is [\`${page.src}\`](${REPO}/blob/${commit}/${page.src}) at commit \`${commit.slice(0, 7)}\`, copied when the site was built. To change it, change that file.${page.tierNote ? ' ' + page.tierNote : ''}`,
		':::',
		'',
	].join('\n');
	const images = htmlImages(body, page);
	const out = frontMatter({ ...page, title, description }) + notice + '\n' + images.restore(escapeOutsideCode(rewriteLinks(images.markdown, page)));
	const outPath = path.join(DOCS, `${page.route}.md`);
	fs.mkdirSync(path.dirname(outPath), { recursive: true });
	fs.writeFileSync(outPath, out);
	written.push({ ...page, title, description });
	console.log(`[sync-atrio] ${page.src} -> src/content/docs/${page.route}.md`);
}

// The overview page of the docs section, one entry per doc, in the sidebar's groups and order.
const overview = [
	frontMatter({
		title: 'Documentation',
		description: 'The reference documentation of ATRIO, taken from the ATRIO repository each time the site is built.',
	}),
	`These pages come straight from the [ATRIO repository](${REPO}) at commit \`${commit.slice(0, 7)}\`. The site is rebuilt every day, so they follow the repository. For the operating standard itself, read [the Standard](../standard/).`,
	'',
	...DOC_GROUPS.flatMap((group) => {
		// An optional doc that is not in ATRIO yet has no page, so it has no entry (and an empty group no heading).
		const pages = group.items.map((item) => written.find((w) => w.src === item.src)).filter(Boolean);
		if (!pages.length) return [];
		return [
			`## ${group.label}`,
			'',
			...pages.map((page) => {
				const link = `[${page.title}](${relativeRoute('docs', page.route)})`;
				return page.description ? `- **${link}:** ${escapeOutsideCode(page.description)}` : `- **${link}**`;
			}),
			'',
		];
	}),
].join('\n');
fs.writeFileSync(path.join(DOCS_SECTION, 'index.md'), overview);
console.log('[sync-atrio] docs overview -> src/content/docs/docs/index.md');

const readme = fs.readFileSync(path.join(atrioDir, 'README.md'), 'utf8').replace(/\r\n/g, '\n');
for (const section of README_SECTIONS) {
	const heading = pickHeading(readme, section.headings);
	const page = { ...section, src: 'README.md' };
	const notice = [
		':::note[From the ATRIO repository]',
		`This page is the "${heading}" section of [\`README.md\`](${REPO}/blob/${commit}/README.md) at commit \`${commit.slice(0, 7)}\`, copied when the site was built. The exact commands may change, so this page follows the README.`,
		':::',
		'',
	].join('\n');
	const body = readmeSection(readme, heading);
	checkPublicRules(body, `README.md "${heading}"`, section.allow);
	const out = frontMatter(page) + section.before + '\n' + notice + '\n' + escapeOutsideCode(rewriteLinks(body, page));
	const outPath = path.join(DOCS, `${page.route}.md`);
	fs.writeFileSync(outPath, out);
	console.log(`[sync-atrio] README.md "${heading}" -> src/content/docs/${page.route}.md`);
}

// The "Install as a plugin" page (launch.mjs). Its source is kept out of the build, and it is copied in only when
// PLUGIN.live is true, or for a local preview (ATRIO_PLUGIN_PAGE=preview). A live page must have every value
// confirmed, and the site must no longer say there is no plugin.
const PLUGIN_PAGE_SRC = path.resolve('src/launch/install-plugin.mdx');
const PLUGIN_PAGE_OUT = path.join(DOCS, 'install-plugin.mdx');
fs.rmSync(PLUGIN_PAGE_OUT, { force: true });
const pluginMode = pluginPageMode();
if (pluginMode === 'off') {
	console.log('[sync-atrio] Install as a plugin: off until launch day (PLUGIN.live in launch.mjs), so the page is not built');
} else {
	if (pluginMode === 'live') {
		const open = unconfirmed();
		if (open.length) {
			throw new Error(
				`launch.mjs: PLUGIN.live is true, but these values are still marked tbc(): ${open.map(([k]) => k).join(', ')}. Confirm each one, or set live back to false.`,
			);
		}
		if (PLUGIN.disclosureChecked !== true) {
			throw new Error('launch.mjs: PLUGIN.live is true, but disclosureChecked is not true. Compare the page with the plugin README first.');
		}
		for (const file of ['src/content/docs/platform-support.mdx', 'src/llms.ts']) {
			const text = fs.readFileSync(path.resolve(file), 'utf8');
			const hit = text.match(/There is no plugin today|There is no plugin yet/);
			if (hit) throw new Error(`${file} still says "${hit[0]}", but the plugin page is live. Update it in the same pull request.`);
		}
	}
	// A section marked section:<field> is left out when that field is null.
	let page = fs.readFileSync(PLUGIN_PAGE_SRC, 'utf8').replace(
		/\{\/\* section:(\w+)[^*]*\*\/\}\n([\s\S]*?)\{\/\* end-section:\1 \*\/\}\n/g,
		(whole, key, body) => (v(PLUGIN[key]) == null ? '' : body),
	);
	checkPublicRules(page, 'src/launch/install-plugin.mdx', ['not a security boundary']);
	fs.writeFileSync(PLUGIN_PAGE_OUT, page);
	console.log(`[sync-atrio] Install as a plugin (${pluginMode}) -> src/content/docs/install-plugin.mdx`);
}

// Say which of ATRIO's docs are not on the site, so publishing another one is a one-line decision.
const listed = new Set(PAGES.map((p) => p.src));
const notOnSite = fs
	.readdirSync(path.join(atrioDir, 'docs'))
	.filter((f) => f.endsWith('.md'))
	.map((f) => `docs/${f}`)
	.filter((f) => !listed.has(f));
if (notOnSite.length) {
	console.log(`[sync-atrio] ATRIO docs not on the site (add a line to atrio-docs.mjs to publish one): ${notOnSite.join(', ')}`);
}
console.log(`[sync-atrio] ATRIO at ${commit.slice(0, 7)}`);
