# symcrys portal

The front page of symcrys.org. Everything else is in [`README.md`](README.md).

This file is the source of the rules of this repository, for people and agents. The standard of the
organisation: [symcrys/.github](https://github.com/symcrys/.github).

## Commands

- Test: `npm test`
- Build: `npm run build`
- Everything before a pull request: [`docs/verification.md`](docs/verification.md)

## Rules that always hold

- Conversation in German; everything in the repository in English. The page is in English and German,
  starts in English, switches under the same address, and every change of text is made in both. German
  in Swiss spelling (ss).
- Every statement about an app or the library has a source in that project.
- Static page: no data to third parties, no external fonts or scripts, no cookies, no analytics.
- No web app manifest and no service worker: the apps under this domain stay installable on their own.
- Link addresses are an interface. Every entry in browser storage is named `symcrys-portal-…`.
- A new runtime dependency only with the maintainer's consent.
- Public repository: nothing private. On the maintainer's computer commit with the GitHub noreply
  address.

## Read when needed

| Before | Read |
|---|---|
| a change of features, content or scope | [`PRODUCT.md`](PRODUCT.md) |
| a change of the interface | [`DESIGN.md`](DESIGN.md) |
| storage, links, anything loaded at runtime, hosting | [`SECURITY.md`](SECURITY.md) |
| handing over a change | [`docs/verification.md`](docs/verification.md) |
| reviewing | [`REVIEW.md`](REVIEW.md) |

## Way of working

- Ask when something is unclear; say so when you do not know.
- A question that would change the plan, a rule, a convention or the design goes to the maintainer
  with options and a recommendation, before the work.
- Open work, ideas, bugs and questions are issues; larger work is an `epic` issue. No TODO, STATUS or
  BACKLOG files.
- An issue labelled `idea` is not commissioned: implement it only on the maintainer's word.
- One pull request, one item; what turns up on the way becomes an issue. A pull request that changes
  a rule changes its file too.
- Never commit to `main`: a short-lived branch, then a pull request.
- The description of a pull request says what changes and why, what was verified and what not, and,
  under "Review", tier, last reviewed commit, findings and what was done about each.
- Merging, releases, tags and publishing only on the maintainer's OK.
- Releases follow Semantic Versioning, with a `CHANGELOG.md`; the public site changes only with a
  release.

## Review

Every pull request gets an independent review before it is merged: an agent given only repository,
branch and purpose, or `/code-review`. It follows [`REVIEW.md`](REVIEW.md) and reviews the change
(`git diff main...HEAD`), not the project. Findings are verified, then fixed or answered in the pull
request; a follow-up starts at the last reviewed commit, noted there. No Claude review in GitHub
Actions (cost).

| Tier | What | Check |
|---|---|---|
| Normal | everything not listed under thorough | review of the diff (`/code-review medium`) |
| Thorough | statements about apps and library, link addresses and storage, privacy text, rules, headers, `wrangler.jsonc`, workflows, publishing, deleting or moving content | as normal, plus claims against their sources and the verification of `docs/verification.md` (`/code-review high`) |

When in doubt, thorough.
