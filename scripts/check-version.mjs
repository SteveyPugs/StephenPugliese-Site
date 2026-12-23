import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const lock = JSON.parse(readFileSync('package-lock.json', 'utf8'));
const changelog = readFileSync('CHANGELOG.md', 'utf8');
const manifest = JSON.parse(readFileSync('.release-please-manifest.json', 'utf8'));

function parseVersion(value) {
  if (typeof value !== 'string' || !/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(value)) {
    throw new Error(`Expected a stable semantic version (major.minor.patch), got ${value}`);
  }
  return value.split('.').map(BigInt);
}

function isGreater(next, previous) {
  return next.some(
    (part, i) => part > previous[i] && next.slice(0, i).every((p, j) => p === previous[j]),
  );
}

const version = parseVersion(pkg.version);
if (lock.version !== pkg.version || lock.packages?.['']?.version !== pkg.version) {
  throw new Error('package.json and package-lock.json versions must match.');
}

if (manifest['.'] !== pkg.version) {
  throw new Error('Release Please manifest and package versions must match.');
}

const releaseHeading = changelog.split(/\r?\n/).find((line) => line.startsWith('## ['));
if (
  !releaseHeading?.startsWith(`## [${pkg.version}]`) ||
  !/\d{4}-\d{2}-\d{2}\)?$/.test(releaseHeading)
) {
  throw new Error(`Add a dated top release heading for ${pkg.version} to CHANGELOG.md.`);
}

const base = process.env.BASE_SHA;
if (base) {
  if (!/^[0-9a-f]{40}$/i.test(base)) throw new Error('Invalid base commit SHA.');
  const basePackage = JSON.parse(
    execFileSync('git', ['show', `${base}:package.json`], { encoding: 'utf8' }),
  );
  const previous = parseVersion(basePackage.version);
  const releasePR = (process.env.PR_HEAD || '').startsWith('release-please--branches--master');
  if (releasePR) {
    if (!isGreater(version, previous)) {
      throw new Error(`Release PR must increase the version above ${basePackage.version}.`);
    }
  } else {
    if (pkg.version !== basePackage.version) {
      throw new Error(
        'Leave the version unchanged on normal PRs. Release Please manages version bumps.',
      );
    }
    if (!/^(feat|fix)(\([^()]+\))?!?: .+/.test(process.env.PR_TITLE || '')) {
      throw new Error(
        'Use a conventional PR title: feat: ..., fix: ..., or feat!: ... for a breaking change.',
      );
    }
  }
}

console.log(`Release version ${pkg.version} and changelog are valid.`);
