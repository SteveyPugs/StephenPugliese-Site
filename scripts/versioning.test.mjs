import test from 'node:test';
import assert from 'node:assert/strict';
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
