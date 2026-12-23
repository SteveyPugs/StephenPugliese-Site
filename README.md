# Stephen Pugliese — Personal website

Static Astro + TypeScript portfolio. Tailwind CSS 4 and custom accessible styling. No backend or paid hosting needed.

## Local development

Use Node 24 and npm.
```sh
npm ci
npm run dev
npm run check:json
npm run check:format
npm run check:version
npm run check
npm run build
npm run preview
```

JSON files use two-space indentation and a final newline. Run `npm run format:json` before committing. CI runs `npm run check:json` to enforce this.

Run `npm run format` before committing to format Astro templates, HTML, CSS, TypeScript, scripts, and workflow files. CI checks formatting with Prettier. Compiled HTML is optimized by Astro and is not stored in Git.

Edit career and projects in `src/content.ts`. Pages live in `src/pages/`. The current monogram is deliberate until a current headshot is supplied. Add verified LinkedIn and preferred public contact details to the contact page before public launch.

## Release process

Use a conventional pull request title, then squash and merge using that title as the squash commit subject:

- `fix: ...` — patch version for a bug fix, content update, or routine improvement.
- `feat: ...` — minor version for a new feature or page.
- `feat!: ...` — major version for a breaking change.

Do not manually change package versions or release notes on feature branches. After a feature PR is merged, Release Please opens or updates a release PR with the next version, updated package and lockfile versions, a manifest update, and generated changelog notes. Review and squash-merge the release PR after its build check passes. Release Please then publishes a GitHub release and version tag. The GitHub Pages deployment continues on every push to master.

One-time repository setup: Settings → Actions → General → Workflow permissions → Allow GitHub Actions to create and approve pull requests. The release workflow uses the built-in GitHub token. GitHub may require you to approve CI workflows on the automatically created release PR; select Approve workflows to run when prompted. No long-lived token is required.

The CI build checks that the versions in package.json, package-lock.json, the release manifest, and the most recent changelog entry agree. Normal PRs retain the current version, and automated release PRs must increase it.

## GitHub Pages deployment

1. Review and merge the replacement branch only when ready.
2. In repository Settings → Pages, select GitHub Actions as the source. Run the Pages workflow on master. Default build serves the repository path at https://steveypugs.github.io/StephenPugliese-Site/.
3. Test every page on the default address first.
4. Verify ownership of the custom domain in GitHub and configure the custom domain in repository Pages settings. In Settings → Secrets and variables → Actions → Variables, set SITE_URL to https://www.stephenpugliese.com and SITE_BASE to /. Re-run the workflow.
5. Only when ready, update the DNS at the confirmed registrar using GitHub's current custom-domain instructions; preserve unrelated DNS records such as email. Enable HTTPS once available.

No DNS changes have been made. Domain registration remains separate.
