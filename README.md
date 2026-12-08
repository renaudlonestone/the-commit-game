# The Commit Game

Get better at writing commit messages. Each level puts you in a code review inside a fake IDE:
look at the changed files, read the conversation with the coding agent, then write the commit
message that meets every target. Every message must follow
[Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/).

```
┌──────────┬───────────────────────────────┬───────────────┐
│ Changed  │ Diff of the selected file     │ Agent         │
│ files    │                               │ conversation  │
├──────────┴───────────────────────────────┼───────────────┤
│ Commit message input                     │ Targets ✓ ✗   │
└──────────────────────────────────────────┴───────────────┘
```

## Stack

The setup is based on [lonestone-boilerplate](https://github.com/lonestone/lonestone-boilerplate):

- pnpm workspace with catalogs, Node 24
- `apps/web-spa`: React 19, React Router 8 in SPA mode (`ssr: false`), Vite 8, Tailwind CSS 4
- oxlint + oxfmt, lefthook git hooks, and commitlint, because this repo's own commits are Conventional Commits too
- Vitest for the rule engine and level validation

There is no backend. Levels are YAML files bundled at build time, and all checks run in the browser.
Progress and drafts are stored in `localStorage`.

## Getting started

```sh
pnpm install
pnpm dev          # http://localhost:5173
pnpm test         # rule engine + validates every level
pnpm typecheck
pnpm lint && pnpm fmt
pnpm build        # static site in apps/web-spa/build/client
```

The build is a plain static SPA. When you deploy it, configure the host to serve `index.html`
for unknown paths so deep links like `/levels/dark-mode` work. For Apache, the build ships an
`.htaccess` (from `apps/web-spa/public/`) that does this; it needs `mod_rewrite` and `AllowOverride`.

To serve it under a sub-path instead of the domain root, set `BASE_PATH` when building (or running
the dev server): `BASE_PATH=/the-commit-game pnpm build`.

## Project layout

```
apps/web-spa/
├── levels/                    # ← one YAML file per level, played in file name order
└── app/
    ├── root.tsx, routes.ts
    ├── components/            # shared UI (mini markdown renderer)
    ├── lib/
    └── features/
        ├── commit/            # Conventional Commits parser/validator + check engine
        ├── levels/            # YAML schema (zod), loader, unified diff parser
        ├── progress/          # localStorage progress & drafts
        ├── home/              # level selection
        └── game/              # the IDE review screen
```

## Writing a level

Add a file in `apps/web-spa/levels/`, e.g. `06-my-level.yaml`. The number prefix sets the order.

````yaml
id: my-level # kebab-case, unique, used in the URL
title: The empty cart crash
difficulty: 1 # 1 to 3
project:
  name: shopfront
  description: An e-commerce storefront built with React and TypeScript.
  branch: fix/empty-cart-crash # optional, defaults to "main"

conversation: # the fake agent chat, supports `code`, **bold**, *italic*, lists and ``` blocks
  - from: user # "user" or "agent"
    text: |
      Sentry is on fire, it's ticket **#212**…
  - from: agent
    text: |
      Found it…

checks: # the "Is Conventional Commits 1.0.0 compliant" check is always added first
  - title: Uses the type for bug fixes # shown in the targets list
    on: type # part of the message to test, see below (default: message)
    pattern: '^fix$' # JavaScript regex, single-quote it in YAML
    flags: 'i' # optional: i, m, s, u
    negate: false # optional: pass when the pattern does NOT match
    hint: Shown under the target while it fails # optional

solution: | # a reference message, shown after the level is completed
  fix(cart): handle carts without items in total

changeset: | # raw `git diff` output
  diff --git a/src/cart.ts b/src/cart.ts
  ...
````

### Check targets (`on`)

| `on`          | Value tested                                            | Example for `feat(api)!: drop v1` |
| ------------- | ------------------------------------------------------- | --------------------------------- |
| `message`     | The whole message (normalized: LF, trimmed end)         | everything                        |
| `header`      | The first line                                          | `feat(api)!: drop v1`             |
| `type`        | The type                                                | `feat`                            |
| `scope`       | The scope, or `''` when there is none                   | `api`                             |
| `description` | The text after `: `                                     | `drop v1`                         |
| `body`        | Paragraphs between the header and the footers           |                                   |
| `footers`     | One footer per line, `Token: value` or `Token #value`   |                                   |
| `breaking`    | `'true'` or `'false'` (`!` marker or `BREAKING CHANGE`) | `true`                            |

When the header is not a valid Conventional Commits header, `type`, `scope`, `description` and
`breaking` can't be read, so checks on them fail, even with `negate: true`.

### Tips

- Get the changeset from a real repository (`git diff`, `git show --format= <sha>`) and paste
  it indented under `changeset: |`. Blank context lines may be left empty.
- Always single-quote `pattern`. Regexes often contain `: ` or ` #`, which mean something else in YAML.
- `pnpm test` validates every level: the schema, that the regexes compile, that hunk headers match
  their content, and that `solution` passes every check.
