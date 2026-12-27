# Stephen Pugliese — Personal website

Static Astro + TypeScript portfolio. Tailwind CSS 4 and custom accessible styling. No backend or paid hosting needed.

**Live site:** [www.stephenpugliese.com](https://www.stephenpugliese.com) · [GitHub releases](https://github.com/SteveyPugs/StephenPugliese-Site/releases)

## Local development

Use Node 24 and npm.
```sh
npm ci
npm run dev
npm run check:json
npm run check:format
npm run test:versioning
npm run check:version
npm run check
npm run build
npm run preview
```

Run `npm run test:versioning` to test the patch, minor, and major release calculations locally without changing package versions.

JSON files use two-space indentation and a final newline. Run `npm run format:json` before committing. CI runs `npm run check:json` to enforce this.

Run `npm run format` before committing to format Astro templates, HTML, CSS, TypeScript, scripts, and workflow files. CI checks formatting with Prettier. Compiled HTML is optimized by Astro and is not stored in Git.

Edit career and projects in `src/content.ts`. Pages live in `src/pages/`. The current monogram is deliberate until a current headshot is supplied. Keep public contact information and social links current.

## Writing Insights

Create a Markdown file in `src/insights/` using an existing draft as a template. The filename becomes the URL slug. Frontmatter defines title, description, publication date, category, tags and draft status. Articles default to draft; set `draft: false` only when ready to publish. The article list, reading times, category filters, six-per-page pagination, search, related articles, and RSS feed update automatically. Optionally include a `linkedinCaption` for editorial review. It is never rendered on production pages, and is used for LinkedIn sharing only when explicitly requested.

`npm run dev` shows drafts for editorial review. Run `npm run build -- --mode preview` for a static preview with clearly marked drafts, or a normal `npm run build` for production without drafts. Drafts never enter RSS. Do not deploy a preview build. Run `npm run preview:insights` to generate `.insights-preview/Insights-review.html`: a standalone editorial review file with the rendered article pages and draft LinkedIn captions, isolated from the production `dist/` output. Open it in a browser. Drafts in the public GitHub repository remain publicly readable as source; use an uncommitted local draft for confidential writing.

## LinkedIn sharing (assisted by default)

For each article, add `linkedinPublish: true` and a reviewed `linkedinCaption` in frontmatter, then set `draft: false` and merge the PR. After a successful master Pages deployment, the workflow checks the live HTTPS URL for the exact article revision. It creates a GitHub issue assigned to Stephen (@SteveyPugs) with the ready-to-copy caption, article link, and link to LinkedIn. GitHub delivers assignment notifications according to your notification preferences. Open the issue, copy the caption and URL into a personal LinkedIn post, then close the issue after posting. No LinkedIn developer account, token, or company page is needed.

The repository and its issues are public, so only opt in when the caption is ready to be public. Articles without explicit opt-in get no sharing task. Preview builds, draft articles, PRs, and failed deployments cannot trigger sharing. Editing an already handled slug does not create another issue or post. To pause assisted sharing, set the Actions repository variable `LINKEDIN_ASSISTED_ENABLED` to `false`.

### Optional automatic sharing

Automatic posting remains disabled unless explicitly enabled. If desired later, create a LinkedIn developer app and add the **Share on LinkedIn** product. Follow the [official guide](https://learn.microsoft.com/en-us/linkedin/consumer/integrations/self-serve/share-on-linkedin) to authorize the personal profile using `w_member_social` and retrieve the person URN. Add repository secrets `LINKEDIN_ACCESS_TOKEN` and `LINKEDIN_PERSON_URN` (format `urn:li:person:...`). Never commit tokens or paste them into PRs. Renew expired tokens as needed.

Set the repository variable `LINKEDIN_PUBLISH_ENABLED` to `true` only when ready to switch to direct posting. Remove it or set it to `false` to return to assisted mode. Set both variables to `false` to pause all sharing. Previously notified slugs are not automatically posted after switching modes, because Stephen may already have shared them manually.

A separate `linkedin-publications` branch stores the delivery ledger at `.github/linkedin-publications.json`. It does not deploy the site. The workflow reserves each slug before creating a single issue or making a single LinkedIn request. Completed deliveries are recorded as `notified` (issue created, not a LinkedIn post) or `posted` (direct LinkedIn post). If interrupted, the reservation stays pending and cannot be retried automatically. Check the job log, GitHub Issues, and LinkedIn as appropriate; update the record to reflect the confirmed outcome, or remove the reservation only after confirming no delivery occurred. Never delete the ledger branch or rename a published article slug without preserving its publication record. The ledger contains no credentials or captions. A sharing failure does not undo a successful website deployment.

Run `npm run test:linkedin` for mock-based tests. The separate `npm run build:linkedin` writes a private manifest to `.linkedin-build/`; it is never uploaded to Pages. Do not deploy that build.

## Release process

Use a conventional pull request title, then squash and merge using that title as the squash commit subject:

- `fix: ...` — patch version for a bug fix, content update, or routine improvement.
- `feat: ...` — minor version for a new feature or page.
- `feat!: ...` — major version for a breaking change.

Before opening a PR, fetch the latest `master` and prepare its release using the exact planned PR title:

```sh
git fetch origin master
npm run prepare:version -- "fix: describe the change"
git add package.json package-lock.json CHANGELOG.md
```

Commit the prepared files with your changes, push the branch, and open the PR with the same title on the same UTC date. The command computes the next version from `origin/master`, updates all three release files, and is safe to repeat. For an existing PR, pass its UTC creation date as an optional second argument (e.g. `2026-12-23`). Re-run if the base or title changes; review the diff before committing.

For same-repository PRs, the Prepare PR version workflow remains an automatic fallback: it calculates the expected release from the PR base, title and creation date, and commits only if the files differ. It does not execute PR code with write permissions. When the files are prepared before the PR opens, the bot has nothing to commit, so the initial build can validate them without a second approval.

The PR-only CI workflow (`.github/workflows/ci.yml`) runs the required `build` check and validates the exact version and changelog against the current PR base. If the fallback bot does have to commit a correction, GitHub may require approval of the resulting workflow; approve it on the PR. Fork contributors must prepare the same files themselves using the local command (with `origin/master` pointing at the intended base). Enable the repository rule requiring branches to be up to date before merging to avoid overlapping version bumps across concurrent PRs.

After merging to master, the Pages workflow (`.github/workflows/pages.yml`) runs the same build, deploys the site, and publishes a GitHub release and tag using the version already merged. Neither deployment nor release runs on PRs. Both workflows use the shared build action (`.github/actions/build-site/action.yml`). Release publishing does not change any repository files.

## GitHub Pages deployment

The portfolio is live on GitHub Pages at https://www.stephenpugliese.com. The apex domain, https://stephenpugliese.com, redirects to the canonical www address. HTTPS is enforced.

- **Deployment source:** GitHub Actions (the Pages workflow deploys after a successful build on `master`).
- **Custom domain:** `www.stephenpugliese.com` in repository Settings → Pages.
- **Actions variables:** `SITE_URL=https://www.stephenpugliese.com` and `SITE_BASE=/`.

Domain registration and unrelated DNS records remain separate from hosting. See the [GitHub Pages custom-domain documentation](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) if the domain configuration changes.

The footer displays the version from `package.json` at build time and links to the corresponding GitHub release.
