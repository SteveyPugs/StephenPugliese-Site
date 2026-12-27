import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const origin = 'https://www.stephenpugliese.com';
const branch = 'linkedin-publications';
const ledgerPath = '.github/linkedin-publications.json';
const timeout = () => AbortSignal.timeout(15000);

export function validateArticle(article) {
  if (
    !/^[a-z0-9][a-z0-9-]*$/.test(article.slug) ||
    article.url !== origin + '/insights/' + article.slug + '/' ||
    !/^[a-f0-9]{64}$/.test(article.revision) ||
    typeof article.caption !== 'string' ||
    !article.caption.trim() ||
    article.caption.length > 2800 ||
    typeof article.title !== 'string' ||
    typeof article.description !== 'string'
  )
    throw new Error('Invalid publication manifest entry');
}

export function createPayload(article, author) {
  return {
    author,
    lifecycleState: 'PUBLISHED',
    specificContent: {
      'com.linkedin.ugc.ShareContent': {
        shareCommentary: { text: article.caption },
        shareMediaCategory: 'ARTICLE',
        media: [
          {
            status: 'READY',
            originalUrl: article.url,
            title: { text: article.title },
            description: { text: article.description },
          },
        ],
      },
    },
    visibility: { 'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC' },
  };
}

export async function verifyPage(article, request = fetch) {
  validateArticle(article);
  const res = await request(article.url, {
    redirect: 'error',
    signal: timeout(),
    cache: 'no-store',
  });
  if (!res.ok) return false;
  const html = await res.text();
  return html.includes('<meta name="insight-revision" content="' + article.revision + '"');
}

export async function publishEligible(
  articles,
  { ledger, verify, share, sha, mode = 'automatic', log = console.log },
) {
  if (!['automatic', 'assisted'].includes(mode)) throw new Error('Invalid LinkedIn delivery mode');
  const completedStatus = mode === 'assisted' ? 'notified' : 'posted';
  const completedAt = mode === 'assisted' ? 'notifiedAt' : 'postedAt';
  for (const article of articles) validateArticle(article);
  let unresolved = false;
  for (const article of articles) {
    const current = await ledger.read();
    const previous = Object.hasOwn(current.posts, article.slug)
      ? current.posts[article.slug]
      : undefined;
    if (['posted', 'notified'].includes(previous?.status)) {
      log('Already handled: ' + article.slug);
      continue;
    }
    if (previous) {
      log('Publication requires manual review: ' + article.slug);
      unresolved = true;
      continue;
    }
    if (!(await verify(article))) throw new Error('Live revision not verified: ' + article.slug);
    const pending = { status: 'pending', mode, commit: sha, reservedAt: new Date().toISOString() };
    // Compare-and-swap before sending. Never automatically retry a reserved delivery.
    await ledger.write(current, { ...current.posts, [article.slug]: pending });
    const id = await share(article);
    const latest = await ledger.read();
    if (
      latest.posts[article.slug]?.status !== 'pending' ||
      latest.posts[article.slug]?.commit !== sha ||
      latest.posts[article.slug]?.mode !== mode
    ) {
      throw new Error('Publication reservation changed; review the delivery manually');
    }
    await ledger.write(latest, {
      ...latest.posts,
      [article.slug]: {
        ...pending,
        status: completedStatus,
        [completedAt]: new Date().toISOString(),
        id,
      },
    });
    log((mode === 'assisted' ? 'Notification created: ' : 'Shared: ') + article.slug);
  }
  if (unresolved) throw new Error('Pending LinkedIn publication(s) require manual review');
}

function githubLedger(repo, token, sha) {
  const base = 'https://api.github.com/repos/' + repo;
  async function api(path, method = 'GET', data) {
    return fetch(base + path, {
      method,
      redirect: 'error',
      signal: timeout(),
      headers: {
        Authorization: 'Bearer ' + token,
        Accept: 'application/vnd.github+json',
        'Content-Type': 'application/json',
        'X-GitHub-Api-Version': '2022-11-28',
      },
      ...(data ? { body: JSON.stringify(data) } : {}),
    });
  }
  async function requireOk(res) {
    if (!res.ok) throw new Error('GitHub ledger request failed: HTTP ' + res.status);
    return res;
  }
  return {
    async initialize() {
      const ref = await api('/git/ref/heads/' + branch);
      if (ref.status === 404) {
        const created = await api('/git/refs', 'POST', { ref: 'refs/heads/' + branch, sha });
        if (created.status === 422) await requireOk(await api('/git/ref/heads/' + branch));
        else await requireOk(created);
      } else await requireOk(ref);
    },
    async read() {
      const res = await api('/contents/' + ledgerPath + '?ref=' + branch);
      if (res.status === 404) return { posts: {}, sha: undefined };
      const file = await (await requireOk(res)).json();
      const data = JSON.parse(Buffer.from(file.content, 'base64').toString('utf8'));
      if (
        data.version !== 1 ||
        !data.posts ||
        Array.isArray(data.posts) ||
        typeof data.posts !== 'object'
      )
        throw new Error('Invalid publication ledger');
      return { posts: data.posts, sha: file.sha };
    },
    async write(current, posts) {
      await requireOk(
        await api('/contents/' + ledgerPath, 'PUT', {
          message: 'chore: record LinkedIn publication state',
          branch,
          content: Buffer.from(JSON.stringify({ version: 1, posts }, null, 2) + '\n').toString(
            'base64',
          ),
          ...(current.sha ? { sha: current.sha } : {}),
        }),
      );
    },
  };
}

export function createIssuePayload(article) {
  validateArticle(article);
  // A fence longer than any backtick run keeps the copyable caption literal.
  const fence = '`'.repeat(
    Math.max(3, ...Array.from(article.caption.matchAll(/`+/g), (match) => match[0].length + 1)),
  );
  return {
    title: ('Share Insight on LinkedIn: ' + article.title).slice(0, 180),
    assignees: ['SteveyPugs'],
    body: [
      'Your Insight has been published and the live revision verified.',
      'Article: ' + article.url,
      'Copy the prepared caption and link below, then open [LinkedIn](https://www.linkedin.com/feed/) and create a post on your personal profile.',
      fence + '\n' + article.caption + '\n\n' + article.url + '\n' + fence,
      '- [ ] Review the caption and link\n- [ ] Publish manually on LinkedIn and close this issue',
      'No LinkedIn post has been sent automatically.',
      '<!-- insight-share:' + article.slug + ' -->',
    ].join('\n\n'),
  };
}

export async function createShareIssue(article, repo, token, request = fetch) {
  const res = await request('https://api.github.com/repos/' + repo + '/issues', {
    method: 'POST',
    redirect: 'error',
    signal: timeout(),
    headers: {
      Authorization: 'Bearer ' + token,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
      'X-GitHub-Api-Version': '2022-11-28',
    },
    body: JSON.stringify(createIssuePayload(article)),
  });
  if (res.status !== 201)
    throw new Error(
      'GitHub notification failed (HTTP ' + res.status + '); review pending reservation',
    );
  const issue = await res.json();
  if (!Number.isInteger(issue.number))
    throw new Error('GitHub notification response invalid; review pending reservation');
  if (!issue.assignees?.some((assignee) => assignee.login.toLowerCase() === 'steveypugs')) {
    throw new Error('GitHub issue created but assignment failed; review pending reservation');
  }
  return 'issue:' + issue.number;
}

async function main() {
  const articles = JSON.parse(await readFile('.linkedin-build/_linkedin-manifest.json', 'utf8'));
  if (!Array.isArray(articles)) throw new Error('Invalid publication manifest');
  if (!articles.length) return console.log('No eligible Insights to share.');
  articles.forEach(validateArticle);
  const mode = process.argv[2] ?? 'assisted';
  if (!['assisted', 'automatic'].includes(mode)) throw new Error('Invalid LinkedIn delivery mode');
  const {
    GITHUB_TOKEN,
    GITHUB_REPOSITORY,
    GITHUB_SHA,
    LINKEDIN_ACCESS_TOKEN,
    LINKEDIN_PERSON_URN,
  } = process.env;
  if (
    !GITHUB_TOKEN ||
    !GITHUB_REPOSITORY ||
    !GITHUB_SHA ||
    (mode === 'automatic' &&
      (!LINKEDIN_ACCESS_TOKEN || !/^urn:li:person:[A-Za-z0-9_-]+$/.test(LINKEDIN_PERSON_URN ?? '')))
  ) {
    throw new Error('LinkedIn publisher configuration missing or invalid');
  }
  const ledger = githubLedger(GITHUB_REPOSITORY, GITHUB_TOKEN, GITHUB_SHA);
  await ledger.initialize();
  await publishEligible(articles, {
    ledger,
    sha: GITHUB_SHA,
    mode,
    async verify(article) {
      for (let i = 0; i < 3; i++) {
        try {
          if (await verifyPage(article)) return true;
        } catch {
          /* retry verification only */
        }
        if (i < 2) await new Promise((resolve) => setTimeout(resolve, 5000));
      }
      return false;
    },
    async share(article) {
      if (mode === 'assisted') return createShareIssue(article, GITHUB_REPOSITORY, GITHUB_TOKEN);
      const res = await fetch('https://api.linkedin.com/v2/ugcPosts', {
        method: 'POST',
        redirect: 'error',
        signal: timeout(),
        headers: {
          Authorization: 'Bearer ' + LINKEDIN_ACCESS_TOKEN,
          'Content-Type': 'application/json',
          'X-Restli-Protocol-Version': '2.0.0',
        },
        body: JSON.stringify(createPayload(article, LINKEDIN_PERSON_URN)),
      });
      if (res.status !== 201)
        throw new Error(
          'LinkedIn publication failed (HTTP ' +
            res.status +
            '); review pending reservation before retrying',
        );
      return res.headers.get('x-restli-id');
    },
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
