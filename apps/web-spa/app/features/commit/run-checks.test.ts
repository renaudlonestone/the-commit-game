import { describe, expect, it } from 'vitest'
import { CONVENTIONAL_COMMIT_CHECK_ID, runChecks } from './run-checks'
import type { RegexCheck } from './run-checks'

const check = (overrides: Partial<RegexCheck>): RegexCheck => ({
  id: 'check',
  title: 'Check',
  on: 'message',
  pattern: '.',
  flags: '',
  negate: false,
  ...overrides,
})

describe('runChecks', () => {
  it('always runs the Conventional Commits check first', () => {
    const [first] = runChecks([], 'not conventional')
    expect(first).toMatchObject({ id: CONVENTIONAL_COMMIT_CHECK_ID, passed: false })
    expect(first!.details.length).toBeGreaterThan(0)
  })

  it('matches the pattern against the requested part of the message', () => {
    const message = 'fix(cart): handle empty carts\n\nSome body.\n\nCloses #212'
    const results = runChecks(
      [
        check({ id: 'type', on: 'type', pattern: '^fix$' }),
        check({ id: 'scope', on: 'scope', pattern: '^cart$' }),
        check({ id: 'description', on: 'description', pattern: '^handle' }),
        check({ id: 'body', on: 'body', pattern: '^Some body\\.$' }),
        check({ id: 'footers', on: 'footers', pattern: '^Closes #212$', flags: 'm' }),
        check({ id: 'breaking', on: 'breaking', pattern: '^false$' }),
        check({ id: 'header', on: 'header', pattern: '^.{1,72}$' }),
      ],
      message,
    )
    expect(results.every((result) => result.passed)).toBe(true)
  })

  it('supports negated checks', () => {
    const [, result] = runChecks(
      [check({ on: 'description', pattern: '\\.$', negate: true })],
      'fix: a.',
    )
    expect(result!.passed).toBe(false)
  })

  it('fails header-part checks when the header is not conventional, even negated', () => {
    const [, result] = runChecks([check({ on: 'type', pattern: 'x', negate: true })], 'oops')
    expect(result!.passed).toBe(false)
  })

  it('shows the hint only while failing', () => {
    const hinted = check({ on: 'type', pattern: '^feat$', hint: 'Use feat' })
    expect(runChecks([hinted], 'fix: a')[1]!.details).toEqual(['Use feat'])
    expect(runChecks([hinted], 'feat: a')[1]!.details).toEqual([])
  })
})
