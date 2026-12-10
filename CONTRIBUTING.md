# Contributing

This repo is a Claude Code plugin marketplace. Most of it is generated from a private upstream repo, so check which kind of file you are changing before you open a pull request.

## Generated files

These are overwritten on every regeneration. A pull request that edits them directly will be lost.

- Every `SKILL.md` under `plugins/`
- Every `plugin.json` under `plugins/*/.claude-plugin/`
- `.claude-plugin/marketplace.json`
- `README.md`. To change its wording, edit `scripts/readme.template.md` instead.

## Hand-written files

Edit these directly in a pull request.

- Everything in `scripts/`, including `scripts/readme.template.md`
- Everything in `.github/`, such as the CI workflows
- Everything in `assets/`, such as the README banner
- `LICENSE`
- This file

## Changing skill wording

Open an issue here that describes the change you want. A maintainer moves it upstream and regenerates this repo. The upstream repo is private, so outside contributors cannot regenerate.

## What belongs in this repo

Pull requests are welcome for the generator, validation, CI and docs.

## Regenerating (maintainers)

```bash
node scripts/build-from-site.mjs <firmable-developer>/content/marketplace/items .
```

## Before you open a pull request

Run `node scripts/validate.mjs`. It checks the plugin layout and exits non-zero with one line per problem.
