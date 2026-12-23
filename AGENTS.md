# Repository instructions for coding agents

## Pull requests and releases

- Work on a feature branch; never commit directly to `master`.
- Choose the intended conventional PR title first: `fix: ...` for a patch, `feat: ...` for a minor release, or `feat!: ...` for a breaking change.
- **Before opening every PR**, fetch the latest release base and prepare the version with that exact title:

  ```sh
  git fetch origin master
  npm run prepare:version -- "fix: describe the change"
  ```

- Commit the generated `package.json`, `package-lock.json`, and `CHANGELOG.md` with the proposed changes before opening the PR. Use the same title and UTC date when opening the PR. If a PR already exists, use its actual UTC creation date as the optional second argument; re-prepare when the base or title changes.
- When working through the GitHub API instead of a local clone, use the same `prepareRelease` logic in `scripts/versioning.cjs` against the current PR base, planned title, and UTC creation date. Commit all three generated files before creating the PR.
- Run the repository's formatting, JSON, versioning tests, version validation, Astro type check, and production build as applicable. Verify GitHub Actions checks after opening or updating a PR.
- Do not rely on the Prepare PR version workflow to generate the initial release files; it is an automatic fallback only. Do not weaken validation or workflow security to avoid an approval.
- Keep PR titles and squash-merge subjects consistent. Leave PRs unmerged unless Stephen explicitly requests a merge.

See the Release process in `README.md` for details.
