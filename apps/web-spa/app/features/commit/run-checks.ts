import { formatFooter, parseCommit, validateConventionalCommit } from './parse-commit'
import type { ParsedCommit } from './parse-commit'

/** Part of the commit message a regex check is applied to. */
export const CHECK_TARGETS = [
  'message',
  'header',
  'type',
  'scope',
  'description',
  'body',
  'footers',
  'breaking',
] as const
export type CheckTarget = (typeof CHECK_TARGETS)[number]

export interface RegexCheck {
  id: string
  title: string
  hint?: string
  on: CheckTarget
  pattern: string
  flags: string
  negate: boolean
}

export interface CheckResult {
  id: string
  title: string
  passed: boolean
  /** Why the check fails (empty when it passes). */
  details: string[]
}

export const CONVENTIONAL_COMMIT_CHECK_ID = 'conventional-commits'
export const CONVENTIONAL_COMMIT_CHECK_TITLE = 'Is Conventional Commits 1.0.0 compliant'

/**
 * Value a check is matched against, or `null` when it cannot be extracted
 * (e.g. `type` on a header that is not conventional). A `null` target always fails.
 */
export function resolveTarget(commit: ParsedCommit, target: CheckTarget): string | null {
  switch (target) {
    case 'message':
      return commit.message
    case 'header':
      return commit.header
    case 'type':
      return commit.type
    case 'scope':
      return commit.scope
    case 'description':
      return commit.description
    case 'body':
      return commit.body
    case 'footers':
      return commit.footers.map(formatFooter).join('\n')
    case 'breaking':
      return commit.headerValid ? String(commit.isBreaking) : null
  }
}

export function runRegexCheck(check: RegexCheck, commit: ParsedCommit): CheckResult {
  const value = resolveTarget(commit, check.on)
  const matches = value !== null && new RegExp(check.pattern, check.flags).test(value)
  const passed = value !== null && matches !== check.negate
  return {
    id: check.id,
    title: check.title,
    passed,
    details: passed || !check.hint ? [] : [check.hint],
  }
}

/** Runs the mandatory Conventional Commits check followed by the level-specific checks. */
export function runChecks(checks: RegexCheck[], message: string): CheckResult[] {
  const commit = parseCommit(message)
  const errors = validateConventionalCommit(message)

  return [
    {
      id: CONVENTIONAL_COMMIT_CHECK_ID,
      title: CONVENTIONAL_COMMIT_CHECK_TITLE,
      passed: errors.length === 0,
      details: errors,
    },
    ...checks.map((check) => runRegexCheck(check, commit)),
  ]
}
