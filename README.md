[![CI](https://github.com/dotenorio/git_aliases/actions/workflows/ci.yml/badge.svg)](https://github.com/dotenorio/git_aliases/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/git_aliases)](https://www.npmjs.com/package/git_aliases)

# git_aliases

Creates short aliases for git commands in your global git config, on Windows, macOS and Linux:

```bash
npx git_aliases
```

Then `git st`, `git co main`, `git lg`... Aliases you already have are **kept**: nothing is removed or replaced unless you ask with `--force`.

## Aliases

| Alias | Runs |
| --- | --- |
| `git al` | `git config --get-regexp ^alias\.` (lists your aliases) |
| `git co` | `git checkout` |
| `git cb` | `git checkout -b` |
| `git ca` | `git checkout -a` |
| `git br` | `git branch` |
| `git ba` | `git branch -a` |
| `git ci` | `git commit` |
| `git st` | `git status` |
| `git ss` | `git status -s` |
| `git ft` | `git fetch` |
| `git pl` | `git pull` |
| `git ps` | `git push` |
| `git psdc` | `git config --global push.default current` (push the current branch to a branch with the same name) |
| `git ad` | `git add .` |
| `git cm` | `git commit -m` |
| `git in` | `git init` |
| `git lg` | last 10 commits, one per line, with hash, message, author and date |
| `git la` | `git log --oneline --all --graph` |
| `git rv` | `git remote -v` |
| `git df` | `git diff` |

## Options

```bash
npx git_aliases --list      # show the aliases, change nothing
npx git_aliases --dry-run   # show what would change, change nothing
npx git_aliases --force     # also replace aliases you already have with the same name
npx git_aliases --remove    # remove the aliases this tool created (only those unchanged)
```

Requires [git](https://git-scm.com) and [Node.js](https://nodejs.org) 20 or newer.

## Upgrading from 2.x

- Version 2 ran by itself on `npm install` and **deleted every alias in your global git config** before creating its own. Version 3 only runs when you call it, and keeps your aliases.
- On Windows, version 2 also set the `LC_ALL` environment variable for your user. Version 3 does not. If `git log` shows broken accents on Windows, run `setx LC_ALL C.UTF-8` yourself, once.
- The standalone executables are no longer built: use `npx git_aliases`. The old ones stay on the [2.0.1 release](https://github.com/dotenorio/git_aliases/releases/tag/v2.0.1).
- `git st` runs `git status`; the short status is `git ss` (as in 2.0.1).

## Development

```bash
npm install
npm test    # runs against a temporary git config, never yours
npm run lint
```

## Publishing

Bump `version` in `package.json`, merge, then run **Actions → Publish to npm → Run workflow**. It uses npm Trusted Publishing, so no token is stored: the package's settings on npmjs.com point to `.github/workflows/publish.yml` in this repository.

## License

[MIT](LICENSE)
