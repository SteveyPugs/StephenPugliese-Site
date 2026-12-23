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

Each pull request must advance the version using semantic versioning: `npm version patch --no-git-tag-version` for fixes, `npm version minor --no-git-tag-version` for features, or `npm version major --no-git-tag-version` for breaking changes. This updates both package JSON files. Add a dated heading and notes at the top of CHANGELOG.md for that version. CI checks the version against the target branch and verifies that the lockfile and changelog agree.

## GitHub Pages deployment

1. Review and merge the replacement branch only when ready.
2. In repository Settings → Pages, select GitHub Actions as the source. Run the Pages workflow on master. Default build serves the repository path at https://steveypugs.github.io/StephenPugliese-Site/.
3. Test every page on the default address first.
4. Verify ownership of the custom domain in GitHub and configure the custom domain in repository Pages settings. In Settings → Secrets and variables → Actions → Variables, set SITE_URL to https://www.stephenpugliese.com and SITE_BASE to /. Re-run the workflow.
5. Only when ready, update the DNS at the confirmed registrar using GitHub's current custom-domain instructions; preserve unrelated DNS records such as email. Enable HTTPS once available.

No DNS changes have been made. Domain registration remains separate.
