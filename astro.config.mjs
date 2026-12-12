// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

// The GitHub Pages workflow passes --site and --base at build time, so the same
// build works on atriostandard.com and on the github.io address before the
// custom domain is set. Internal links in the content are relative for the same reason.
export default defineConfig({
	site: 'https://atriostandard.com',
	integrations: [
		starlight({
			title: 'ATRIO',
			description:
				'Agents write the code. You keep the decisions. ATRIO gives Claude Code a persistent CTO, Architect and Team Lead, so you lead an engineering org instead of babysitting sessions.',
			social: [{ icon: 'github', label: 'ATRIO on GitHub', href: 'https://github.com/ori-atary/atrio' }],
			customCss: ['./src/styles/atrio.css'],
			components: {
				Footer: './src/components/Footer.astro',
			},
			head: [
				{ tag: 'meta', attrs: { name: 'theme-color', content: '#173c59' } },
				{ tag: 'meta', attrs: { name: 'twitter:card', content: 'summary' } },
			],
			sidebar: [
				{
					label: 'Start here',
					items: [
						{ label: 'Why ATRIO', link: '/why/' },
						{ label: 'Getting started', link: '/getting-started/' },
						{ label: 'Platform support and limitations', link: '/platform-support/' },
					],
				},
				{
					label: 'How it works',
					items: [
						{ label: 'The organisation', link: '/how-it-works/organisation/' },
						{ label: 'How work flows', link: '/how-it-works/work-and-review/' },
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
				{ label: 'The Standard (v2.3)', link: '/standard/' },
				{
					label: 'Reference',
					items: [
						{ label: 'Adopting ATRIO', link: '/reference/adopting/' },
						{ label: 'Harness facts', link: '/reference/harness-facts/' },
						{ label: 'Migrating from CEO Trio', link: '/reference/migrating-from-ceo-trio/' },
					],
				},
				{ label: 'Build log', link: '/build-log/' },
			],
		}),
	],
});
