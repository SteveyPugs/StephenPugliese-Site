import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { nextVersion, prepareRelease } from './versioning.cjs';

test('conventional titles select major, minor, and patch bumps', () => {
  assert.equal(nextVersion('1.9.7', 'fix: typo'), '1.9.8');
  assert.equal(nextVersion('1.9.7', 'feat(site): add page'), '1.10.0');
  assert.equal(nextVersion('1.9.7', 'feat!: redesign'), '2.0.0');
  assert.equal(nextVersion('1.9.7', 'fix(api)!: change'), '2.0.0');
  assert.throws(() => nextVersion('1.9.7', 'update page'));
  assert.throws(() => nextVersion('1.9', 'feat: page'));
});

test('preparation is deterministic, retains dependencies and release history', () => {
  const input = {
    basePackage: { version: '1.1.0' },
    baseChangelog: '# Changelog\n\n## [1.1.0] - 2026-12-22\n\n- Old entry\n',
    headPackage: { version: '1.1.0', dependencies: { astro: '^7.0.0' } },
    headLock: {
      version: '1.1.0',
      packages: { '': { version: '1.1.0' }, 'node_modules/astro': { version: '7.0.0' } },
    },
    title: 'feat: add page',
    date: '2026-12-23',
  };
  const result = prepareRelease(input);
  assert.equal(result.version, '1.2.0');
  assert.match(
    result.files['CHANGELOG.md'],
    /## \[1\.2\.0\] - 2026-12-23\n\n### Added\n\n- add page\n\n## \[1\.1\.0\]/,
  );
  assert.deepEqual(
    JSON.parse(result.files['package.json']).dependencies,
    input.headPackage.dependencies,
  );
  assert.equal(
    JSON.parse(result.files['package-lock.json']).packages['node_modules/astro'].version,
    '7.0.0',
  );
  assert.deepEqual(
    prepareRelease({
      ...input,
      headPackage: JSON.parse(result.files['package.json']),
      headLock: JSON.parse(result.files['package-lock.json']),
    }),
    result,
  );
});

test('local preparation matches CI and is repeatable', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'site-version-'));
  const run = (command, args) =>
    execFileSync(command, args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  const git = (...args) => run('git', args);
  const read = (path) => readFileSync(join(cwd, path), 'utf8');
  const write = (path, content) => writeFileSync(join(cwd, path), content);
  const script = fileURLToPath(new URL('./prepare-version.mjs', import.meta.url));
  const title = 'fix: improve release preparation';
  const date = '2026-12-23';
  const prepare = (description = title) => run('node', [script, description, date]);

  try {
    const files = {
      'package.json': '{ "version": "1.2.2" }\n',
      'package-lock.json': '{ "version": "1.2.2", "packages": { "": { "version": "1.2.2" } } }\n',
      'CHANGELOG.md': '# Changelog\n\n## [1.2.2] - 2026-12-22\n\n- Previous release\n',
    };
    for (const [path, content] of Object.entries(files)) write(path, content);
    git('init', '-q', '-b', 'master');
    git('add', '.');
    git('-c', 'user.name=Test', '-c', 'user.email=test@example.invalid', 'commit', '-qm', 'base');
    git('update-ref', 'refs/remotes/origin/master', 'HEAD');

    assert.throws(() => prepare(), /feature branch/);
    git('switch', '-qc', 'fix/test');
    assert.throws(() => prepare('invalid title'), /Use a PR title/);
    for (const [path, content] of Object.entries(files)) assert.equal(read(path), content);

    const expected = prepareRelease({
      basePackage: JSON.parse(files['package.json']),
      baseChangelog: files['CHANGELOG.md'],
      headPackage: JSON.parse(files['package.json']),
      headLock: JSON.parse(files['package-lock.json']),
      title,
      date,
    });
    assert.match(prepare(), /Prepared 1\.2\.3/);
    for (const [path, content] of Object.entries(expected.files)) assert.equal(read(path), content);
    prepare();
    for (const [path, content] of Object.entries(expected.files)) assert.equal(read(path), content);
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});
