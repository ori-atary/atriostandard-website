// /llms-full.txt: every page of the site as one plain-text file, for language models.
import type { APIRoute } from 'astro';
import { INTRO, sitePages } from '../llms';
import { standardVersionNumber, releaseVersionNumber } from '../../standard-version.mjs';

/** The page source as plain text: MDX imports, exports, comments and tags go; a card or link card keeps its title; the standard's version and the newest release are filled in. */
function plainBody(body = '') {
	return body
		.replace(/^(?:import|export) .*$/gm, '')
		.replace(/\{STANDARD_VERSION\}/g, standardVersionNumber())
		.replace(/\{RELEASE_VERSION\}/g, releaseVersionNumber())
		.replace(/\{\/\*[\s\S]*?\*\/\}/g, '')
		.replace(/<(?:Card|LinkCard|Aside)\b[^>]*\btitle="([^"]*)"[^>]*?\/?>/g, '\n**$1**\n')
		.replace(/<\/?(?:[A-Z][A-Za-z0-9]*|p|div|span|blockquote|figure|figcaption|br)(\s[^>]*)?\/?>/g, '')
		.replace(/^\t+/gm, '')
		.replace(/\n{3,}/g, '\n\n')
		.trim();
}

export const GET: APIRoute = async ({ site }) => {
	const pages = await sitePages(site!);
	const parts = [INTRO];
	for (const { entry, url } of pages) {
		parts.push(`---\n\n# ${entry.data.title}\n\nURL: ${url}\n\n${plainBody(entry.body)}`);
	}
	return new Response(parts.join('\n\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
