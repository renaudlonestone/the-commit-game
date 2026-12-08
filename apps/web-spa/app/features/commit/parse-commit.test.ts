import { describe, expect, it } from 'vitest'
import { parseCommit, validateConventionalCommit } from './parse-commit'

describe('parseCommit', () => {
  it('parses a header-only commit', () => {
    const commit = parseCommit('feat(parser): add arrays support')
    expect(commit).toMatchObject({
      headerValid: true,
      type: 'feat',
      scope: 'parser',
      description: 'add arrays support',
      breakingMark: false,
      body: '',
      footers: [],
      isBreaking: false,
    })
  })

  it('uses an empty scope when there is none', () => {
    expect(parseCommit('docs: fix typo').scope).toBe('')
  })

  it('separates body and footers', () => {
    const commit = parseCommit(
      [
        'fix: prevent racing of requests',
        '',
        'Introduce a request id and a reference to latest request.',
        '',
        'Remove timeouts which were used to mitigate the racing issue.',
        '',
        'Reviewed-by: Z',
        'Refs: #123',
      ].join('\n'),
    )
    expect(commit.body).toBe(
      'Introduce a request id and a reference to latest request.\n\nRemove timeouts which were used to mitigate the racing issue.',
    )
    expect(commit.footers).toEqual([
      { token: 'Reviewed-by', separator: ': ', value: 'Z' },
      { token: 'Refs', separator: ': ', value: '#123' },
    ])
  })

  it('supports the `token #value` footer separator', () => {
    expect(parseCommit('fix: a\n\nCloses #212').footers).toEqual([
      { token: 'Closes', separator: ' #', value: '212' },
    ])
  })

  it('appends continuation lines to the previous footer', () => {
    const commit = parseCommit('feat!: a\n\nBREAKING CHANGE: first line\nsecond line\nRefs: #1')
    expect(commit.footers).toEqual([
      { token: 'BREAKING CHANGE', separator: ': ', value: 'first line\nsecond line' },
      { token: 'Refs', separator: ': ', value: '#1' },
    ])
  })

  it('detects breaking changes from the `!` marker or the footer', () => {
    expect(parseCommit('feat(api)!: drop v1').isBreaking).toBe(true)
    expect(parseCommit('feat: drop v1\n\nBREAKING CHANGE: v1 is gone').isBreaking).toBe(true)
    expect(parseCommit('feat: drop v1\n\nBREAKING-CHANGE: v1 is gone').isBreaking).toBe(true)
    expect(parseCommit('feat: add v2').isBreaking).toBe(false)
  })

  it('normalizes CRLF and trailing whitespace', () => {
    expect(parseCommit('fix: a\r\n\r\nbody  \r\n\n').message).toBe('fix: a\n\nbody')
  })
})

describe('validateConventionalCommit', () => {
  it.each([
    'docs: fix typo',
    'feat(parser): add arrays support',
    'feat(api)!: send an email when a product is shipped',
    'chore!: drop support for Node 6\n\nBREAKING CHANGE: use JavaScript features not available in Node 6.',
    'revert: let us never again speak of the noodle incident\n\nRefs: 676104e, a215868',
    'FIX: case of the type does not matter',
  ])('accepts %j', (message) => {
    expect(validateConventionalCommit(message)).toEqual([])
  })

  it.each([
    ['', /write a commit message/i],
    ['fix typo', /colon/],
    ['fix:typo', /space after the colon/],
    ['fix:  typo', /immediately follow/],
    ['fix: ', /description/],
    ['fix(): typo', /scope cannot be empty/],
    ['fix (ui): typo', /no spaces/i],
    ['fix(ui: typo', /parentheses/],
    ['fix-ui: typo', /single word/],
    ['fix: typo\nbody', /blank line/],
    ['feat: a\n\nbreaking change: everything', /uppercase/],
    ['feat: a\n\nBREAKING CHANGE #12', /colon and a space/],
  ])('rejects %j', (message, error) => {
    const errors = validateConventionalCommit(message)
    expect(errors.length).toBeGreaterThan(0)
    expect(errors.join('\n')).toMatch(error)
  })
})
