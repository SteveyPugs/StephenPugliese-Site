const { prepareRelease } = require('./versioning.cjs');

module.exports = async ({ github, context, core }) => {
  const repo = context.repo;
  const { data: pr } = await github.rest.pulls.get({
    ...repo,
    pull_number: context.payload.pull_request.number,
  });
  if (
    pr.state !== 'open' ||
    pr.base.ref !== 'master' ||
    pr.head.repo?.full_name !== pr.base.repo.full_name ||
    pr.head.ref === pr.base.ref
  ) {
    core.info('Skipping PR outside trusted same-repository branches.');
    return;
  }
  const read = async (path, ref) => {
    const { data } = await github.rest.repos.getContent({ ...repo, path, ref });
    if (data.type !== 'file' || data.encoding !== 'base64') throw new Error('Cannot read ' + path);
    return Buffer.from(data.content, 'base64').toString('utf8');
  };
  const [basePackage, baseChangelog, headPackage, headLock, headChangelog] = await Promise.all([
    read('package.json', pr.base.sha),
    read('CHANGELOG.md', pr.base.sha),
    read('package.json', pr.head.sha),
    read('package-lock.json', pr.head.sha),
    read('CHANGELOG.md', pr.head.sha),
  ]);
  const { version, files } = prepareRelease({
    basePackage: JSON.parse(basePackage),
    baseChangelog,
    headPackage: JSON.parse(headPackage),
    headLock: JSON.parse(headLock),
    title: pr.title,
    date: pr.created_at.slice(0, 10),
  });
  const current = {
    'package.json': headPackage,
    'package-lock.json': headLock,
    'CHANGELOG.md': headChangelog,
  };
  const changes = Object.entries(files).filter(([path, content]) => content !== current[path]);
  if (!changes.length) {
    core.info('PR already contains version ' + version);
    return;
  }
  const { data: parent } = await github.rest.git.getCommit({ ...repo, commit_sha: pr.head.sha });
  const { data: tree } = await github.rest.git.createTree({
    ...repo,
    base_tree: parent.tree.sha,
    tree: changes.map(([path, content]) => ({ path, content, mode: '100644', type: 'blob' })),
  });
  const { data: commit } = await github.rest.git.createCommit({
    ...repo,
    message: 'chore: prepare version ' + version,
    tree: tree.sha,
    parents: [pr.head.sha],
  });
  await github.rest.git.updateRef({
    ...repo,
    ref: 'heads/' + pr.head.ref,
    sha: commit.sha,
    force: false,
  });
  core.info('Prepared ' + version + ' on PR #' + pr.number);
};
