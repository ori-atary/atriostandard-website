// Copies the reference pages from the ATRIO repository into the site at build time,
// so the Standard and the reference docs never drift from the repository.
// It only reads the ATRIO repository; it never writes to it.
//
// Where the ATRIO checkout comes from:
//   - ATRIO_DIR, if set (the GitHub Actions workflow checks ATRIO out into .atrio);
//   - otherwise ./.atrio, cloned shallow from GitHub the first time.

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const REPO = 'https://github.com/ori-atary/atrio';
const DOCS = path.resolve('src/content/docs');
const atrioDir = path.resolve(process.env.ATRIO_DIR ?? '.atrio');

/** Each synced page: its file in ATRIO, its route on the site, and its front matter. */
const PAGES = [
	{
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
	},
	{
		src: 'docs/adopting.md',
		route: 'reference/adopting',
		title: 'Adopting ATRIO',
		description: 'Install ATRIO, see the status of every part, and find where things live in the repository.',
	},
	{
		src: 'docs/migrating-to-atrio.md',
		route: 'reference/migrating-from-ceo-trio',
		title: 'Migrating from CEO Trio',
		description: 'ATRIO was formerly named CEO-Trio. How to move an installation and a project to the new names.',
	},
];

/**
 * Pages taken from one section of ATRIO's README. Until ATRIO has its public facts page,
 * the README is the one source to quote for install steps, so they are never hard-coded here.
 */
const README_SECTIONS = [
	{
		heading: 'Getting started',
		route: 'getting-started',
		title: 'Getting started',
		description: 'Install ATRIO, set up your installation profile, establish your first Trio and give your CTO a first request.',
		before: [
			':::caution[Platform support today]',
			'Windows 11 is the only platform with full tests and real use. On Linux in WSL the installer and its tests pass, but no role has been run there yet. macOS is untested. See [Platform support and limitations](../platform-support/).',
			':::',
			'',
		].join('\n'),
	},
];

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

/** The site names models by tier only, so a synced page that names a model stops the build. */
function assertNoModelNames(text, where) {
	const hit = text.match(/\b(Opus|Sonnet|Haiku|Fable)\b/i);
	if (hit) {
		throw new Error(`${where} names the model "${hit[0]}". The site describes models by tier only: add a replacement to that page's tierOnly list in scripts/sync-atrio.mjs.`);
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

function frontMatter(page) {
	const q = (s) => JSON.stringify(s);
	return ['---', `title: ${q(page.title)}`, `description: ${q(page.description)}`, '---', ''].join('\n');
}

ensureCheckout();
const commit = execFileSync('git', ['-C', atrioDir, 'rev-parse', 'HEAD']).toString().trim();

for (const page of PAGES) {
	const source = fs.readFileSync(path.join(atrioDir, page.src), 'utf8').replace(/\r\n/g, '\n');
	// The site shows the title from front matter, so the file's own first heading is dropped.
	let body = source.replace(/^#\s+.*\n+/, '');
	for (const [from, to] of page.tierOnly ?? []) body = body.split(from).join(to);
	assertNoModelNames(body, page.src);
	const notice = [
		':::note[From the ATRIO repository]',
		`This page is [\`${page.src}\`](${REPO}/blob/${commit}/${page.src}) at commit \`${commit.slice(0, 7)}\`, copied when the site was built. To change it, change that file.${page.tierNote ? ' ' + page.tierNote : ''}`,
		':::',
		'',
	].join('\n');
	const out = frontMatter(page) + notice + '\n' + escapeOutsideCode(rewriteLinks(body, page));
	const outPath = path.join(DOCS, `${page.route}.md`);
	fs.mkdirSync(path.dirname(outPath), { recursive: true });
	fs.writeFileSync(outPath, out);
	console.log(`[sync-atrio] ${page.src} -> src/content/docs/${page.route}.md`);
}
const readme = fs.readFileSync(path.join(atrioDir, 'README.md'), 'utf8').replace(/\r\n/g, '\n');
for (const section of README_SECTIONS) {
	const page = { ...section, src: 'README.md' };
	const notice = [
		':::note[From the ATRIO repository]',
		`This page is the "${section.heading}" section of [\`README.md\`](${REPO}/blob/${commit}/README.md) at commit \`${commit.slice(0, 7)}\`, copied when the site was built. The exact commands may change, so this page follows the README.`,
		':::',
		'',
	].join('\n');
	const body = readmeSection(readme, section.heading);
	assertNoModelNames(body, `README.md "${section.heading}"`);
	const out = frontMatter(page) + section.before + '\n' + notice + '\n' + escapeOutsideCode(rewriteLinks(body, page));
	const outPath = path.join(DOCS, `${page.route}.md`);
	fs.writeFileSync(outPath, out);
	console.log(`[sync-atrio] README.md "${section.heading}" -> src/content/docs/${page.route}.md`);
}
console.log(`[sync-atrio] ATRIO at ${commit.slice(0, 7)}`);
