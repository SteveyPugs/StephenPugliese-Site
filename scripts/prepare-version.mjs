import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { prepareRelease } from './versioning.cjs';

const [title, date = new Date().toISOString().slice(0, 10), ...extra] = process.argv.slice(2);
if (!title || extra.length) {
  throw new Error('Usage: npm run prepare:version -- "fix: describe change" [YYYY-MM-DD]');
}

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' });
process.chdir(git('rev-parse', '--show-toplevel').trim());

const branch = git('branch', '--show-current').trim();
if (!branch || branch === 'master') {
  throw new Error('Prepare releases on a feature branch, not master or a detached HEAD.');
}
const base = git('rev-parse', '--verify', 'refs/remotes/origin/master^{commit}').trim();
const show = (path) => git('show', base + ':' + path);
const read = (path) => readFileSync(path, 'utf8');

const { version, files } = prepareRelease({
  basePackage: JSON.parse(show('package.json')),
  baseChangelog: show('CHANGELOG.md'),
  headPackage: JSON.parse(read('package.json')),
  headLock: JSON.parse(read('package-lock.json')),
  title,
  date,
});

for (const [path, content] of Object.entries(files)) {
  if (read(path) !== content) writeFileSync(path, content);
}
console.log('Prepared ' + version + ' for "' + title + '" on ' + date + '.');
console.log('Review and commit package.json, package-lock.json, and CHANGELOG.md.');
