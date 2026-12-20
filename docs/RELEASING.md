# Releasing Clipforge

## Automated release flow

1. Every pull request to `main` must use [Conventional Commits](https://www.conventionalcommits.org/): `fix:` produces a patch, `feat:` a minor release, and `!` or `BREAKING CHANGE:` a major release. `docs:`, `test:`, `ci:`, `chore:`, and `refactor:` are valid but do not release by themselves.
2. The PR runs CI, Commitlint, and the portable-archive preflight. No tag or package publication is created at this stage.
3. After merge, **Prepare release** uses Release Please to create or update a Release PR with the calculated version and `CHANGELOG.md` entry.
4. The generated Release PR receives the same checks. Merge it when the version and notes are correct. Release Please creates the immutable `v<version>` tag and GitHub Release; the tag workflows publish npm/GitHub Packages and attach portable archives.

Before enabling the workflow, add a `RELEASE_PLEASE_TOKEN` repository secret. Use a GitHub App installation token or a fine-grained personal access token that can write repository contents and pull requests. It must not be the default `GITHUB_TOKEN`: tags created by that token do not trigger the downstream tag workflows.

For a manual diagnostic run before a release, run **Release preflight** from Actions and enter the intended `v<package.json version>` value.

## Automated publication

The Release Please tag starts two independent workflows:

- `Publish npm package` runs the package gate through `prepublishOnly` and publishes with npm provenance.
- `Publish portable archives` verifies each platform package, then attaches macOS, Linux, and Windows archives plus one combined `SHA256SUMS` file to the GitHub Release.

The current macOS build uses GitHub's Intel runner (`macos-15-intel`) because Apple
Silicon hosted-runner capacity has prevented reliable releases. It produces a macOS
x64 archive only; do not describe a release as arm64-compatible until the ARM64 job
is restored and succeeds.

Both workflows reject a tag whose value does not match `package.json`. Each has
its own concurrency group, so reruns of the same release workflow are serialized
without cancelling the other publication route.

## After publication

1. Check npm shows the expected version and provenance.
2. Download one portable archive, verify its checksum, and run `clipforge doctor`.
3. Confirm the release notes link to the correct changelog entry.
4. Only after stable archive URLs and hashes exist, update the external Homebrew/Scoop manifests. Do not publish a WinGet manifest until unattended Windows upgrades are supported.
