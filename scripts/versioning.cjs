function releaseType(title) {
  const match = /^(feat|fix)(?:\([^()]+\))?(!)?: (\S.*)$/.exec(title || '');
  if (!match)
    throw new Error('Use a PR title: feat: ..., fix: ..., or feat!: ... for a breaking change.');
  return match[2] ? 'major' : match[1] === 'feat' ? 'minor' : 'patch';
}

function nextVersion(version, title) {
  if (!/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(version)) {
    throw new Error('Invalid stable semantic version: ' + version);
  }
  const parts = version.split('.').map(BigInt);
  const index = { major: 0, minor: 1, patch: 2 }[releaseType(title)];
  parts[index] += 1n;
  for (let i = index + 1; i < parts.length; i++) parts[i] = 0n;
  return parts.join('.');
}

function formatJson(value) {
  return JSON.stringify(value, null, 2) + '\n';
}

function prepareRelease({ basePackage, baseChangelog, headPackage, headLock, title, date }) {
  const version = nextVersion(basePackage.version, title);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('Invalid release date.');
  if (!headLock.packages?.['']) throw new Error('Invalid npm lockfile.');
  const type = releaseType(title);
  const section = { major: 'Breaking changes', minor: 'Added', patch: 'Fixed' }[type];
  const description = title.replace(/^[^:]+: /, '').replace(/[\\`*_{}\[\]<>#|]/g, '\\$&');
  const start = baseChangelog.indexOf('\n## [');
  if (start < 0) throw new Error('Missing previous changelog entry.');
  const changelog =
    baseChangelog.slice(0, start) +
    '\n## [' +
    version +
    '] - ' +
    date +
    '\n\n### ' +
    section +
    '\n\n- ' +
    description +
    '\n\n' +
    baseChangelog.slice(start + 1);
  return {
    version,
    files: {
      'package.json': formatJson({ ...headPackage, version }),
      'package-lock.json': formatJson({
        ...headLock,
        version,
        packages: { ...headLock.packages, '': { ...headLock.packages[''], version } },
      }),
      'CHANGELOG.md': changelog,
    },
  };
}

module.exports = { releaseType, nextVersion, prepareRelease };
