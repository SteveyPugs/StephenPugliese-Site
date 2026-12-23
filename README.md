# Stephen Pugliese — Personal website

Static Astro + TypeScript portfolio. Tailwind CSS 4 and custom accessible styling. No backend or paid hosting needed.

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

Edit career and projects in `src/content.ts`. Pages live in `src/pages/`. The current monogram is deliberate until a current headshot is supplied. Add verified LinkedIn and preferred public contact details to the contact page before public launch.

## Release process

Use a conventional pull request title, then squash and merge using that title as the squash commit subject:

- `fix: ...` — patch version for a bug fix, content update, or routine improvement.
- `feat: ...` — minor version for a new feature or page.
- `feat!: ...` — major version for a breaking change.

For same-repository PRs, the Prepare PR version workflow automatically calculates the next version from master and commits the updated package.json, package-lock.json, and changelog directly to the PR branch. It uses the PR title and creation date, and does not execute code from the PR with write permissions. Repeated runs produce the same version until the base or title changes. Review the generated files before squash-merging; no separate release PR is necessary.

The required build validates the exact version and changelog against the current PR base. If GitHub asks you to approve workflows triggered by the bot commit, approve the run on the PR. Fork contributors must prepare the same files themselves. Enable the repository rule requiring branches to be up to date before merging to avoid overlapping version bumps across concurrent PRs.

After a successful master build, a separate job publishes a GitHub release and tag using the version already merged. This does not change any repository files.

## GitHub Pages deployment

1. Review and merge the replacement branch only when ready.
2. In repository Settings → Pages, select GitHub Actions as the source. Run the Pages workflow on master. Default build serves the repository path at https://steveypugs.github.io/StephenPugliese-Site/.
3. Test every page on the default address first.
4. Verify ownership of the custom domain in GitHub and configure the custom domain in repository Pages settings. In Settings → Secrets and variables → Actions → Variables, set SITE_URL to https://www.stephenpugliese.com and SITE_BASE to /. Re-run the workflow.
5. Only when ready, update the DNS at the confirmed registrar using GitHub's current custom-domain instructions; preserve unrelated DNS records such as email. Enable HTTPS once available.

No DNS changes have been made. Domain registration remains separate.
