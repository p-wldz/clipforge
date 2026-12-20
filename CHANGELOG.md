# Changelog

All notable user-facing changes are recorded here. Releases follow calendar-free
semantic versioning; version tags are `v<package.json version>`.

## Unreleased

- Switched portable-release macOS builds to GitHub's Intel runner after repeated Apple Silicon hosted-runner capacity failures. The release archive is macOS x64 only until ARM64 builds can be restored reliably.
- Added a manual, non-publishing release preflight that verifies the selected version, full CI gate, and portable archives on the release runner matrix before a tag is created.
- Added automated Release Please release PRs and Conventional Commit validation for release notes and semantic versioning.

## [0.18.0](https://github.com/p-wldz/clipforge/compare/v0.17.0...v0.18.0) (2026-12-20)


### Features

* **analysis:** add bounded visual evidence sampling ([3b5dd24](https://github.com/p-wldz/clipforge/commit/3b5dd24dfbf588635cbe627f9a41025421c31604))
* **contexts:** add more game presets ([823f9ad](https://github.com/p-wldz/clipforge/commit/823f9adf511c7ac885e7dbf322e1505c318553f7))
* **dashboard:** show local evidence timeline ([77bb920](https://github.com/p-wldz/clipforge/commit/77bb9208dcd87d14688601f4949d3db001f70b1a))
* **review:** add ratings and game context presets ([7a86685](https://github.com/p-wldz/clipforge/commit/7a866854601a83b4dcecf8cd03a1323f276f1823))

## [0.17.0](https://github.com/p-wldz/clipforge/compare/v0.16.0...v0.17.0) (2026-12-20)


### Features

* **analysis:** add bounded visual evidence sampling ([3b5dd24](https://github.com/p-wldz/clipforge/commit/3b5dd24dfbf588635cbe627f9a41025421c31604))
* **contexts:** add more game presets ([823f9ad](https://github.com/p-wldz/clipforge/commit/823f9adf511c7ac885e7dbf322e1505c318553f7))
* **dashboard:** show local evidence timeline ([77bb920](https://github.com/p-wldz/clipforge/commit/77bb9208dcd87d14688601f4949d3db001f70b1a))
* measure dialogue quality and add local diarization ([caaf1a4](https://github.com/p-wldz/clipforge/commit/caaf1a43751d3f13813932dc8f650ea70200d9ef))
* measure dialogue quality and add local diarization ([10c546c](https://github.com/p-wldz/clipforge/commit/10c546cd40c017848a79996f5dbaace229440157))
* **review:** add ratings and game context presets ([7a86685](https://github.com/p-wldz/clipforge/commit/7a866854601a83b4dcecf8cd03a1323f276f1823))

## 0.17.0

- Added per-category recall to the local highlight-quality benchmark, so manually labelled dialogue and gameplay moments can be evaluated independently.
- Added optional, local pyannote diarization for faster-whisper transcripts. Speaker labels are opaque, remain local, and preserve the recognized speech unchanged.
- Added a SQLite migration that retains speaker labels in transcript search and passes them to Conversation Understanding.
- Added setup and doctor diagnostics for the optional diarization environment; tokens remain environment-only and diarization warnings never discard a successful transcript.
- Updated the roadmap to reflect the shipped local transcription, timeline, and benchmark work.

## 0.16.0

- Added a local quality benchmark for highlight proposals, including precision, recall, boundary-error, and duplicate metrics in the CLI and dashboard.
- Added safe single-clip reanalysis that preserves review feedback and missed moments as editing-only calibration.
- Detect replaced source videos and invalidate derived AI analysis without modifying originals.
- Improved the dashboard analysis workflow with local-media discovery, clearer run ownership and progress, and protection against concurrent jobs.
- Added sound-classifier calibration controls, reviewable sound-event evidence, and visual frame attachments for Deep Action Analysis.
- Improved optional-tool setup diagnostics and release documentation.

## 0.15.4

- Added a GitHub Packages mirror published as `@p-wldz/clipforge`.

## 0.15.3

- Fixed Unix portable-archive creation in the GitHub release workflow.

## 0.15.2

- Fixed portable archive verification on hosts where optional FFmpeg tools are not installed.

## 0.15.1

- Fixed npm trusted publishing from GitHub Actions by using an OIDC-compatible npm CLI and avoiding an empty token configuration.

## 0.15.0

- Added OpenAI and Anthropic API-key adapters alongside installed Codex and Claude clients.
- Added explicit local browser MP4 previews for source containers that browsers commonly cannot play.
- Added structured dashboard error references and concise, safe server logs.
- Added cross-platform CI, npm provenance publishing, and portable release archives with checksums.
- Centralized provider metadata so dashboard and CLI choices explain installed-client versus API-key authentication.
