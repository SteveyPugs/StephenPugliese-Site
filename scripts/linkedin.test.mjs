import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createPayload,
  createIssuePayload,
  createShareIssue,
  publishEligible,
  verifyPage,
} from './publish-linkedin.mjs';

const article = {
  slug: 'test-article',
  url: 'https://www.stephenpugliese.com/insights/test-article/',
  title: 'Test article',
  description: 'Test description',
  caption: 'A new article',
  revision: 'a'.repeat(64),
};

function fixture() {
  let posts = {};
  let revision = 0;
  let shares = 0;
  return {
    ledger: {
      async read() {
        return { posts, sha: revision };
      },
      async write(current, next) {
        assert.equal(current.sha, revision);
        posts = next;
        revision++;
      },
    },
    verify: async () => true,
    async share() {
      assert.equal(posts[article.slug].status, 'pending');
      shares++;
      return 'urn:li:share:123';
    },
    sha: 'commit',
    log() {},
    count: () => shares,
  };
}

test('publishes once, after reservation; edits never repost the same slug', async () => {
  const deps = fixture();
  await publishEligible([article], deps);
  await publishEligible([{ ...article, revision: 'b'.repeat(64) }], deps);
  assert.equal(deps.count(), 1);
  assert.equal((await deps.ledger.read()).posts[article.slug].status, 'posted');
});

test('unverified revisions and invalid URLs never reserve or post', async () => {
  const deps = fixture();
  await assert.rejects(
    publishEligible([article], { ...deps, verify: async () => false }),
    /not verified/,
  );
  await assert.rejects(
    publishEligible([{ ...article, url: 'https://example.com' }], deps),
    /Invalid/,
  );
  assert.equal(deps.count(), 0);
  assert.deepEqual((await deps.ledger.read()).posts, {});
});

test('uncertain outcome stays pending and cannot be retried automatically', async () => {
  const deps = fixture();
  await assert.rejects(
    publishEligible([article], {
      ...deps,
      share: async () => {
        throw new Error('timeout');
      },
    }),
    /timeout/,
  );
  await assert.rejects(publishEligible([article], deps), /manual review/);
  assert.equal(deps.count(), 0);
  assert.equal((await deps.ledger.read()).posts[article.slug].status, 'pending');
});

test('reservation conflict prevents a post', async () => {
  const deps = fixture();
  await assert.rejects(
    publishEligible([article], {
      ...deps,
      ledger: {
        ...deps.ledger,
        write: async () => {
          throw new Error('conflict');
        },
      },
    }),
    /conflict/,
  );
  assert.equal(deps.count(), 0);
});

test('live page verification checks exact revision and disallows redirects', async () => {
  assert.equal(
    await verifyPage(article, async (url, options) => {
      assert.equal(url, article.url);
      assert.equal(options.redirect, 'error');
      assert.equal(options.headers, undefined);
      return new Response('<meta name="insight-revision" content="' + article.revision + '">');
    }),
    true,
  );
  assert.equal(await verifyPage(article, async () => new Response('<html>old</html>')), false);
});

test('payload uses a personal profile, approved caption and canonical URL', () => {
  const payload = createPayload(article, 'urn:li:person:abc');
  assert.equal(payload.author, 'urn:li:person:abc');
  const content = payload.specificContent['com.linkedin.ugc.ShareContent'];
  assert.equal(content.shareCommentary.text, article.caption);
  assert.equal(content.media[0].originalUrl, article.url);
  assert.equal(payload.visibility['com.linkedin.ugc.MemberNetworkVisibility'], 'PUBLIC');
});

test('assisted delivery creates one task and prevents later automatic duplicate posting', async () => {
  const deps = fixture();
  await publishEligible([article], { ...deps, mode: 'assisted' });
  const record = (await deps.ledger.read()).posts[article.slug];
  assert.equal(record.status, 'notified');
  assert.equal(record.mode, 'assisted');
  assert.ok(record.notifiedAt);
  assert.equal(record.postedAt, undefined);
  await publishEligible([article], { ...deps, mode: 'assisted' });
  await publishEligible([article], { ...deps, mode: 'automatic' });
  assert.equal(deps.count(), 1);
});

test('automatic delivery also prevents a later duplicate manual task', async () => {
  const deps = fixture();
  await publishEligible([article], deps);
  await publishEligible([article], { ...deps, mode: 'assisted' });
  assert.equal(deps.count(), 1);
});

test('manual share issue contains a literal caption, verified URL, and owner assignment', async () => {
  const entry = { ...article, caption: 'A caption with ``` and @example.' };
  const payload = createIssuePayload(entry);
  assert.deepEqual(payload.assignees, ['SteveyPugs']);
  assert.ok(payload.body.includes('````\n' + entry.caption + '\n\n' + entry.url + '\n````'));
  assert.ok(payload.body.includes('https://www.linkedin.com/feed/'));
  assert.ok(payload.body.includes('No LinkedIn post has been sent automatically.'));
  let requests = 0;
  const id = await createShareIssue(
    entry,
    'SteveyPugs/StephenPugliese-Site',
    'mock-token',
    async (url, options) => {
      requests++;
      assert.equal(url, 'https://api.github.com/repos/SteveyPugs/StephenPugliese-Site/issues');
      assert.equal(options.method, 'POST');
      assert.deepEqual(JSON.parse(options.body), payload);
      return Response.json({ number: 42, assignees: [{ login: 'SteveyPugs' }] }, { status: 201 });
    },
  );
  assert.equal(id, 'issue:42');
  assert.equal(requests, 1);
});

test('notification errors fail closed, including an unassigned issue', async () => {
  for (const response of [
    new Response('', { status: 403 }),
    Response.json({ number: 42, assignees: [] }, { status: 201 }),
  ]) {
    const deps = fixture();
    await assert.rejects(
      publishEligible([article], {
        ...deps,
        mode: 'assisted',
        share: (entry) =>
          createShareIssue(
            entry,
            'SteveyPugs/StephenPugliese-Site',
            'mock-token',
            async () => response,
          ),
      }),
      /notification failed|assignment failed/,
    );
    assert.equal((await deps.ledger.read()).posts[article.slug].status, 'pending');
    await assert.rejects(
      publishEligible([article], { ...deps, mode: 'assisted' }),
      /manual review/,
    );
    assert.equal(deps.count(), 0);
  }
});
