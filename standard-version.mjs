// The version of the ATRIO standard, read from the heading of the Standard in the ATRIO checkout that the
// sync step pulls ("# The ATRIO standard (v2.7, in force from ..."; before v2.7, "(v2.5, in force since ..."), so the
// site follows the standard without a hand edit at each bump. Used by the header link (astro.config.mjs) and the Platform support page.
// The newest release is read the same way from the release notes (further down), for the home and Platform support pages.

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

// The newest ATRIO release, read the same way from the release notes in the same checkout
// (skills/atrio/RELEASE.md): its "version:" line, which must match the file's first "## Release" heading, so a
// release named on the site always has its notes. The standard's version above can stay behind it: release 2.7.1
// carried standard v2.7 unchanged.
const RELEASE_FILE = path.join(path.resolve(process.env.ATRIO_DIR ?? '.atrio'), 'skills', 'atrio', 'RELEASE.md');

/**
 * The newest release's number, such as "2.7.1": the "version:" line, when the first "## Release" heading names the
 * same number. null when there is no checkout, no such line, or the two disagree.
 */
export function findReleaseVersion() {
	try {
		const text = fs.readFileSync(RELEASE_FILE, 'utf8');
		const version = text.match(/^version:\s*(\d+\.\d+(?:\.\d+)?)\s*$/m)?.[1];
		const top = text.match(/^## Release (\d+\.\d+(?:\.\d+)?)\s*$/m)?.[1];
		return version && version === top ? version : null;
	} catch {
		return null;
	}
}

/** The newest release's number, such as "2.7.1". Stops the build when it cannot be read, as the standard's does. */
export function releaseVersionNumber() {
	const version = findReleaseVersion();
	if (!version) {
		throw new Error(
			`Could not read the newest release from ${RELEASE_FILE}: it needs a "version: 2.7.1" line and a first ` +
				'"## Release 2.7.1" heading with the same number. Run the sync step first (npm run sync), or update ' +
				'the patterns in standard-version.mjs if the file changed.',
		);
	}
	return version;
}
