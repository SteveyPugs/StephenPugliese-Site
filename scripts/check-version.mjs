import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { prepareRelease } from './versioning.cjs';

const read = (path) => readFileSync(path, 'utf8');
const pkg = JSON.parse(read('package.json'));
const lock = JSON.parse(read('package-lock.json'));
const changelog = read('CHANGELOG.md');

if (!/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(pkg.version))
  throw new Error('Invalid package version.');
if (lock.version !== pkg.version || lock.packages?.['']?.version !== pkg.version)
  throw new Error('Package and lockfile versions must match.');
const heading = changelog.split('\n').find((line) => line.startsWith('## ['));
if (
  !heading ||
  !heading.startsWith('## [' + pkg.version + '] - ') ||
  !/\d{4}-\d{2}-\d{2}$/.test(heading)
)
  throw new Error('Latest dated changelog entry must match package version.');

const base = process.env.BASE_SHA;
if (base) {
  if (!/^[0-9a-f]{40}$/i.test(base)) throw new Error('Invalid base SHA.');
  const show = (path) => execFileSync('git', ['show', base + ':' + path], { encoding: 'utf8' });
  const expected = prepareRelease({
    basePackage: JSON.parse(show('package.json')),
    baseChangelog: show('CHANGELOG.md'),
    headPackage: pkg,
    headLock: lock,
    title: process.env.PR_TITLE,
    date: process.env.PR_DATE.slice(0, 10),
  });
  for (const [path, content] of Object.entries(expected.files)) {
    if (read(path) !== content)
      throw new Error(
        path +
          ' does not match the expected PR release ' +
          expected.version +
          '. Wait for Prepare PR version.',
      );
  }
}
console.log('Release version ' + pkg.version + ' and changelog are valid.');
