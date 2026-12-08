import { ChevronRight, ExternalLink } from 'lucide-react'
import type { ReactNode } from 'react'
import { InlineMarkdown } from '@/components/mini-markdown'

const SPEC_URL = 'https://www.conventionalcommits.org/en/v1.0.0/'

const RULES = [
  'The header is a **type**, an optional **scope** in parentheses, an optional `!`, then `: ` and the **description**.',
  '`feat` MUST be used for a new feature, `fix` for a bug fix. Other types are allowed.',
  'The scope is a noun describing a section of the codebase: `fix(parser): …`.',
  'The description MUST immediately follow the colon and space. It is a short summary of the change.',
  'The **body** is optional, free-form, and MUST begin one blank line after the description.',
  'One or more **footers** MAY follow one blank line after the body. Each is a word token, then `: ` or ` #`, then a value.',
  'Footer tokens use `-` instead of spaces (`Reviewed-by`). The only exception is `BREAKING CHANGE`.',
  'A breaking change is flagged with `!` before the colon, with a `BREAKING CHANGE: …` footer, or both. `BREAKING-CHANGE` is a synonym.',
  '`BREAKING CHANGE` MUST be uppercase. Everything else is case-insensitive.',
  'Versioning: `fix` → PATCH, `feat` → MINOR, any breaking change → MAJOR.',
]

const CONVENTIONS = [
  'Imperative mood: *add*, not *added* or *adds*. Read it as "If applied, this commit will…".',
  'Lowercase description, no trailing period.',
  'Keep the header under 72 characters (≈ 50 is ideal), and wrap the body at 72.',
  'The body explains **what** and **why**. The diff already shows how.',
]

const TYPES: [type: string, description: string][] = [
  ['feat', 'A new feature for the user'],
  ['fix', 'A bug fix for the user'],
  ['docs', 'Documentation only'],
  ['style', 'Formatting, whitespace, semicolons… No change in meaning'],
  ['refactor', 'Restructures code without fixing a bug or adding a feature'],
  ['perf', 'Improves performance'],
  ['test', 'Adds or corrects tests'],
  ['build', 'Build system or external dependencies (npm, Vite, Docker…)'],
  ['ci', 'CI configuration and scripts'],
  ['chore', "Maintenance that doesn't touch source or test files"],
  ['revert', 'Reverts a previous commit'],
]

const FOOTERS: { keyword: string; description: string; href: string; source: string }[] = [
  {
    keyword: 'BREAKING CHANGE: <description>',
    description: 'Describes what breaks and how to migrate. Triggers a major release.',
    href: `${SPEC_URL}#specification`,
    source: 'Conventional Commits',
  },
  {
    keyword: 'Closes #123',
    description:
      'Closes the issue once merged into the default branch. `Fixes` and `Resolves` work too.',
    href: 'https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/linking-a-pull-request-to-an-issue',
    source: 'GitHub',
  },
  {
    keyword: 'Closes #123',
    description: 'Same keywords on GitLab, also `Implements`.',
    href: 'https://docs.gitlab.com/user/project/issues/managing_issues/#closing-issues-automatically',
    source: 'GitLab',
  },
  {
    keyword: 'Refs: #123',
    description: 'Links an issue, ticket or commit without closing it.',
    href: 'https://github.com/angular/angular/blob/main/contributing-docs/commit-message-guidelines.md',
    source: 'Angular convention',
  },
  {
    keyword: 'Co-authored-by: Name <email>',
    description: 'Credits a co-author. GitHub shows them on the commit.',
    href: 'https://docs.github.com/en/pull-requests/committing-changes-to-your-project/creating-and-editing-commits/creating-a-commit-with-multiple-authors',
    source: 'GitHub',
  },
  {
    keyword: 'Signed-off-by: Name <email>',
    description: 'Certifies you may contribute the code (DCO). Added by `git commit -s`.',
    href: 'https://developercertificate.org/',
    source: 'DCO',
  },
  {
    keyword: 'Reviewed-by: / Acked-by:',
    description: 'Records who reviewed or approved the change.',
    href: 'https://git-scm.com/docs/git-interpret-trailers',
    source: 'Git trailers',
  },
]

function Section({
  title,
  defaultOpen = false,
  children,
}: {
  title: string
  defaultOpen?: boolean
  children: ReactNode
}) {
  return (
    <details open={defaultOpen} className="group border-b border-ide-border">
      <summary className="flex cursor-pointer list-none items-center gap-1.5 px-3 py-2 text-xs font-semibold text-ide-fg select-none hover:bg-ide-raised [&::-webkit-details-marker]:hidden">
        <ChevronRight className="size-3.5 text-ide-muted transition-transform group-open:rotate-90" />
        {title}
      </summary>
      <div className="px-3 pb-3 text-xs leading-relaxed">{children}</div>
    </details>
  )
}

function SourceLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-0.5 text-ide-accent hover:underline"
    >
      {children}
      <ExternalLink className="size-3" />
    </a>
  )
}

/** Cheat sheet for Conventional Commits 1.0.0 and common conventions. */
export function CommitReference() {
  return (
    <div className="text-ide-muted">
      <Section title="Message structure" defaultOpen>
        <pre className="overflow-x-auto rounded-md bg-ide-bg p-2 font-mono text-[11.5px] leading-5 text-ide-fg">
          {'<type>[(scope)][!]: <description>\n\n[optional body]\n\n[optional footer(s)]'}
        </pre>
        <p className="mt-2 mb-1">Example:</p>
        <pre className="overflow-x-auto rounded-md bg-ide-bg p-2 font-mono text-[11.5px] leading-5">
          <span className="text-git-modified">feat</span>
          <span className="text-git-renamed">(api)</span>
          <span className="text-git-deleted">!</span>
          <span className="text-ide-fg">: drop the v1 endpoints</span>
          {'\n\n'}
          <span className="text-ide-muted">
            {'v1 has been deprecated for a year and\nno longer receives traffic.'}
          </span>
          {'\n\n'}
          <span className="text-amber-300">BREAKING CHANGE:</span>
          <span className="text-ide-fg">{' clients must call /v2.'}</span>
          {'\n'}
          <span className="text-amber-300">Refs:</span>
          <span className="text-ide-fg">{' #123'}</span>
        </pre>
      </Section>

      <Section title="Conventional Commits 1.0.0 rules">
        <ul className="list-disc space-y-1.5 pl-4 marker:text-ide-border">
          {RULES.map((rule) => (
            <li key={rule}>
              <InlineMarkdown text={rule} />
            </li>
          ))}
        </ul>
        <p className="mt-2">
          <SourceLink href={SPEC_URL}>Full specification</SourceLink>
        </p>
      </Section>

      <Section title="Common conventions">
        <ul className="list-disc space-y-1.5 pl-4 marker:text-ide-border">
          {CONVENTIONS.map((convention) => (
            <li key={convention}>
              <InlineMarkdown text={convention} />
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Types">
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5">
          {TYPES.map(([type, description]) => (
            <div key={type} className="contents">
              <dt className="font-mono text-ide-fg">{type}</dt>
              <dd>{description}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-2">
          From the{' '}
          <SourceLink href="https://github.com/conventional-changelog/commitlint/tree/master/@commitlint/config-conventional">
            commitlint
          </SourceLink>{' '}
          and{' '}
          <SourceLink href="https://github.com/angular/angular/blob/main/contributing-docs/commit-message-guidelines.md">
            Angular
          </SourceLink>{' '}
          conventions.
        </p>
      </Section>

      <Section title="Footer keywords">
        <ul className="space-y-2.5">
          {FOOTERS.map((footer) => (
            <li key={`${footer.keyword}-${footer.source}`}>
              <code className="font-mono text-ide-fg">{footer.keyword}</code>
              <p>
                <InlineMarkdown text={footer.description} />{' '}
                <SourceLink href={footer.href}>{footer.source}</SourceLink>
              </p>
            </li>
          ))}
        </ul>
      </Section>
    </div>
  )
}
