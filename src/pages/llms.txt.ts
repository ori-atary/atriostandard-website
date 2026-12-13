// /llms.txt: a short guide to the site for language models (see llmstxt.org).
import type { APIRoute } from 'astro';
import { INTRO, sitePages } from '../llms';

export const GET: APIRoute = async ({ site }) => {
	const pages = await sitePages(site!);
	const lines = [INTRO.trimEnd(), `- Every page as one text file: ${new URL('llms-full.txt', pages[0].url).href}`];
	let section = '';
	for (const { entry, url, section: s } of pages) {
		if (s !== section) lines.push('', `## ${(section = s)}`, '');
		const d = entry.data.description;
		lines.push(`- [${entry.data.title}](${url})${d ? `: ${d}` : ''}`);
	}
	return new Response(lines.join('\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
