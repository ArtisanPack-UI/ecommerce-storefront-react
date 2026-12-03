/**
 * Checks that this package and its @artisanpack-ui/ecommerce-storefront-core
 * peer carry one version, and that a tag (when given) matches it.
 *
 * Usage: node scripts/check-versions.mjs [vX.Y.Z]
 *
 * The storefront's packages (the Composer package, -core, -react and -vue)
 * share one version number. The -core peer range must be `^X.Y.0` for this
 * package's X.Y: patch releases of either side stay interchangeable, and a
 * minor or major release moves both.
 */
import { readFileSync } from 'node:fs';

const CORE = '@artisanpack-ui/ecommerce-storefront-core';
const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const version = pkg.version;
const peer = pkg.peerDependencies?.[CORE] ?? null;
const tag = process.argv[2] ? process.argv[2].replace(/^v/, '') : null;
const problems = [];
const semver = /^(\d+)\.(\d+)\.(\d+)(?:-[0-9A-Za-z.-]+)?$/;
const match = semver.exec(version);

if (null === match) {
  problems.push(`The package version (${version}) is not a semantic version.`);
} else if (null === peer) {
  problems.push(`${CORE} is missing from peerDependencies.`);
} else {
  const expected = `^${match[1]}.${match[2]}.0`;

  if (peer !== expected) {
    problems.push(
      `The ${CORE} peer range (${peer}) does not match the package version (${version}): it must be ${expected}.`,
    );
  }

  const dev = pkg.devDependencies?.[CORE];

  if (undefined !== dev && dev !== peer) {
    problems.push(`The ${CORE} dev dependency (${dev}) and peer range (${peer}) differ.`);
  }
}

if (null !== tag && tag !== version) {
  problems.push(`The tag (${tag}) does not match the package version (${version}).`);
}

if (problems.length > 0) {
  for (const problem of problems) {
    console.error(`::error::${problem}`);
  }

  process.exit(1);
}

console.log(`Version ${version} matches the ${CORE} peer (${peer})${null === tag ? '' : ' and the tag'}.`);
