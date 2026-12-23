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

## Release process

Use a conventional pull request title, then squash and merge using that title as the squash commit subject:

- `fix: ...` — patch version for a bug fix, content update, or routine improvement.
- `feat: ...` — minor version for a new feature or page.
- `feat!: ...` — major version for a breaking change.

For same-repository PRs, the Prepare PR version workflow automatically calculates the next version from master and commits the updated package.json, package-lock.json, and changelog directly to the PR branch. It uses the PR title and creation date, and does not execute code from the PR with write permissions. Repeated runs produce the same version until the base or title changes. Review the generated files before squash-merging; no separate release PR is necessary.

The required build validates the exact version and changelog against the current PR base. If GitHub asks you to approve workflows triggered by the bot commit, approve the run on the PR. Fork contributors must prepare the same files themselves. Enable the repository rule requiring branches to be up to date before merging to avoid overlapping version bumps across concurrent PRs.

After a successful master build, a separate job publishes a GitHub release and tag using the version already merged. This does not change any repository files.

## GitHub Pages deployment

The portfolio is live on GitHub Pages at https://www.stephenpugliese.com. The apex domain, https://stephenpugliese.com, redirects to the canonical www address. HTTPS is enforced.

- **Deployment source:** GitHub Actions (the Pages workflow deploys after a successful build on `master`).
- **Custom domain:** `www.stephenpugliese.com` in repository Settings → Pages.
- **Actions variables:** `SITE_URL=https://www.stephenpugliese.com` and `SITE_BASE=/`.
- **DNS:** `www` CNAME points to `steveypugs.github.io`; the apex A records point to GitHub Pages at `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, and `185.199.111.153`.

Domain registration and unrelated DNS records remain separate from hosting. See the [GitHub Pages custom-domain documentation](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) if the domain configuration changes.

The footer displays the version from `package.json` at build time and links to the corresponding GitHub release.
