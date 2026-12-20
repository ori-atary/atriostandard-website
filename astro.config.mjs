// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import fs from 'node:fs';
import path from 'node:path';
import { DOC_GROUPS, docSlug } from './atrio-docs.mjs';
import { findStandardVersion } from './standard-version.mjs';

// The standard's version, read from the heading of the ATRIO checkout that the sync step pulls
// (standard-version.mjs), so the header link follows the standard. Without one, the link shows no version.
const STANDARD_VERSION = findStandardVersion();

// The "Install as a plugin" page is in the site only when the sync step copied it in (launch.mjs), so its sidebar
// entry follows the file.
const PLUGIN_PAGE = fs.existsSync(path.resolve('src/content/docs/install-plugin.mdx'));

// A doc marked optional in atrio-docs.mjs has a page only once its file is in ATRIO, so the sidebar
// lists only the docs the sync step wrote.
const synced = (item) => fs.existsSync(path.resolve('src/content/docs', `${docSlug(item)}.md`));
const SYNCED_GROUPS = DOC_GROUPS.map((group) => ({ ...group, items: group.items.filter(synced) })).filter(
	(group) => group.items.length,
);

// The GitHub Pages workflow passes --site and --base at build time, so the same
// build works on atriostandard.com and on the github.io address before the
// custom domain is set. Internal links in the content are relative for the same reason.
export default defineConfig({
	site: 'https://atriostandard.com',
	// The two reference pages moved into the documentation section; old links still arrive.
	redirects: {
		'/reference/adopting/': '/docs/adopting/',
		'/reference/migrating-from-ceo-trio/': '/docs/migrating-to-atrio/',
	},
	integrations: [
		starlight({
			title: 'ATRIO',
			// The brand mark: the full three-people logo, as the VS Code extension shows it, at 160 px so it stays sharp
			// on high-density screens. The title text stays beside it, so the image itself is decorative.
			logo: { src: './src/assets/atrio-logo.png', alt: '' },
			// The browser tab icon: the same logo without the chest icons and the code sign, cropped closer so the
			// people stay readable at 16 and 32 px. favicon.ico holds 16, 32 and 48; favicon.png is the 32 px copy.
			favicon: '/favicon.ico',
			description:
				'Agents write the code. You keep the decisions. ATRIO gives Claude Code a persistent CTO, Architect and Team Lead, so you lead an engineering org instead of babysitting sessions.',
			social: [{ icon: 'github', label: 'ATRIO on GitHub', href: 'https://github.com/ori-atary/atrio' }],
			customCss: ['./src/styles/atrio.css'],
			components: {
				Footer: './src/components/Footer.astro',
				SiteTitle: './src/components/SiteTitle.astro',
			},
			head: [
				{ tag: 'meta', attrs: { name: 'theme-color', content: '#173c59' } },
				{ tag: 'link', attrs: { rel: 'icon', href: '/favicon.png', type: 'image/png', sizes: '32x32' } },
				// public/apple-touch-icon.png needs no link tag: phones look for it at the site root.
				// The link preview uses the full logo (public/og-image.png, 1280x640). Swap that file to change it.
				{ tag: 'meta', attrs: { property: 'og:image', content: 'https://atriostandard.com/og-image.png' } },
				{ tag: 'meta', attrs: { property: 'og:image:width', content: '1280' } },
				{ tag: 'meta', attrs: { property: 'og:image:height', content: '640' } },
				{
					tag: 'meta',
					attrs: {
						property: 'og:image:alt',
						content: 'ATRIO: a person in gold above three agent roles at a table, with code in front of them.',
					},
				},
				{ tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' } },
				{ tag: 'meta', attrs: { name: 'twitter:image', content: 'https://atriostandard.com/og-image.png' } },
			],
			sidebar: [
				{
					label: 'Start here',
					items: [
						{ label: 'Why ATRIO', link: '/why/' },
						{ label: 'Getting started', link: '/getting-started/' },
						...(PLUGIN_PAGE ? [{ label: 'Install as a plugin', link: '/install-plugin/' }] : []),
						{ label: 'Platform support and limitations', link: '/platform-support/' },
					],
				},
				{
					label: 'How it works',
					items: [
						{ label: 'The organisation', link: '/how-it-works/organisation/' },
						{ label: 'How work flows', link: '/how-it-works/work-and-review/' },
						{ label: 'The work cycle and the board', link: '/how-it-works/work-cycle/' },
						{ label: 'Briefs, messages and handoffs', link: '/how-it-works/handoffs/' },
						{ label: 'Persistence', link: '/how-it-works/persistence/' },
						{ label: 'Governance and assurance', link: '/how-it-works/governance/' },
					],
				},
				{
					label: 'The five principles',
					items: [
						{ label: 'Overview', link: '/principles/' },
						{ label: '1. Autonomous in execution', link: '/principles/autonomous-in-execution/' },
						{ label: '2. Persistent, proportional', link: '/principles/persistent-organisation/' },
						{ label: '3. Policy versus mechanism', link: '/principles/policy-and-mechanism/' },
						{ label: '4. Reality wins', link: '/principles/reality-wins/' },
						{ label: '5. Meaningful involvement', link: '/principles/meaningful-involvement/' },
					],
				},
				{ label: STANDARD_VERSION ? `The Standard (${STANDARD_VERSION})` : 'The Standard', link: '/standard/' },
				// The documentation section is listed in atrio-docs.mjs, and its pages come from the ATRIO repository.
				{
					label: 'Documentation',
					items: [
						{ label: 'Overview', slug: 'docs' },
						...SYNCED_GROUPS.map((group) => ({
							label: group.label,
							items: group.items.map((item) => ({ slug: docSlug(item) })),
						})),
					],
				},
				{ label: 'Build log', link: '/build-log/' },
			],
		}),
	],
});
