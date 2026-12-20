// The version of the ATRIO standard, read from the heading of the Standard in the ATRIO checkout that the
// sync step pulls ("# The ATRIO standard (v2.7, in force from ..."; before v2.7, "(v2.5, in force since ..."), so the
// site follows the standard without a hand edit at each bump. Used by the header link (astro.config.mjs) and the Platform support page.

import fs from 'node:fs';
import path from 'node:path';

const STANDARD_FILE = path.join(path.resolve(process.env.ATRIO_DIR ?? '.atrio'), 'skills', 'atrio', 'STANDARD.md');

/**
 * The version, such as "v2.7": the first thing in brackets in the heading, whatever wording follows it, so a change
 * to the rest of the heading does not stop the build. null when there is no checkout or its heading has no version.
 */
export function findStandardVersion() {
	try {
		return fs.readFileSync(STANDARD_FILE, 'utf8').match(/^#[^\n]*\((v\d+\.\d+)[,)]/m)?.[1] ?? null;
	} catch {
		return null;
	}
}

/** The version number, such as "2.5". Stops the build when it cannot be read, so no page shows a wrong number. */
export function standardVersionNumber() {
	const version = findStandardVersion();
	if (!version) {
		throw new Error(
			`Could not read the standard's version from the first heading of ${STANDARD_FILE}, which should read like ` +
				'"# The ATRIO standard (v2.7, ...". Run the sync step first (npm run sync), or update ' +
				'the pattern in standard-version.mjs if the heading changed.',
		);
	}
	return version.slice(1);
}
