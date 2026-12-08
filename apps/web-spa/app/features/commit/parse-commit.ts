/**
 * Parser + validator for the Conventional Commits 1.0.0 specification.
 * https://www.conventionalcommits.org/en/v1.0.0/#specification
 */

export interface CommitFooter {
  token: string
  separator: ': ' | ' #'
  value: string
}

export interface ParsedCommit {
  /** Normalized message: LF line endings, no trailing whitespace. */
  message: string
  /** First line of the message. */
  header: string
  /** Whether the header matches `type(scope)!: description`. */
  headerValid: boolean
  type: string | null
  /** Empty string when the header is valid but has no scope. */
  scope: string | null
  description: string | null
  /** `!` right before the colon. */
  breakingMark: boolean
  body: string
  footers: CommitFooter[]
  /** `!` marker or a `BREAKING CHANGE` footer. */
  isBreaking: boolean
}

const HEADER_RE =
  /^(?<type>[A-Za-z]+)(?:\((?<scope>[^()\r\n]+)\))?(?<bang>!)?: (?<description>\S.*)$/
const FOOTER_RE = /^(?<token>BREAKING CHANGE|[A-Za-z0-9-]+)(?<separator>: | #)(?<value>.*)$/
const BREAKING_TOKEN_RE = /^BREAKING[ -]CHANGE$/

export function normalizeMessage(input: string): string {
  return input.replace(/\r\n?/g, '\n').trimEnd()
}

export function formatFooter(footer: CommitFooter): string {
  return `${footer.token}${footer.separator}${footer.value}`
}

function splitParagraphs(lines: string[]): string[][] {
  const paragraphs: string[][] = []
  let current: string[] = []
  for (const line of lines) {
    if (line.trim() === '') {
      if (current.length > 0) paragraphs.push(current)
      current = []
    } else {
      current.push(line)
    }
  }
  if (current.length > 0) paragraphs.push(current)
  return paragraphs
}

export function parseCommit(input: string): ParsedCommit {
  const message = normalizeMessage(input)
  const [header = '', ...rest] = message.split('\n')
  const match = HEADER_RE.exec(header)

  // Footers are the trailing paragraphs whose first line is a `token: value` / `token #value` pair.
  const paragraphs = splitParagraphs(rest)
  let footerStart = paragraphs.length
  while (footerStart > 0 && FOOTER_RE.test(paragraphs[footerStart - 1]![0]!)) footerStart--

  const footers: CommitFooter[] = []
  for (const line of paragraphs.slice(footerStart).flat()) {
    const footer = FOOTER_RE.exec(line)?.groups
    const last = footers.at(-1)
    if (footer) {
      footers.push({
        token: footer.token!,
        separator: footer.separator as CommitFooter['separator'],
        value: footer.value!,
      })
    } else if (last) {
      last.value += `\n${line}`
    }
  }

  const body = paragraphs
    .slice(0, footerStart)
    .map((p) => p.join('\n'))
    .join('\n\n')

  const breakingMark = match?.groups?.bang === '!'

  return {
    message,
    header,
    headerValid: match !== null,
    type: match?.groups?.type ?? null,
    scope: match ? (match.groups?.scope ?? '') : null,
    description: match?.groups?.description ?? null,
    breakingMark,
    body,
    footers,
    isBreaking: breakingMark || footers.some((f) => BREAKING_TOKEN_RE.test(f.token)),
  }
}

/** Explains why a header does not match `type(scope)!: description`. */
function diagnoseHeader(header: string): string {
  if (header.trim() === '') return 'The first line (header) cannot be empty.'
  if (/^\s/.test(header)) return 'The header must start with the type, without leading spaces.'

  const colon = header.indexOf(':')
  if (colon === -1) {
    return 'The header needs a type followed by a colon and a space, e.g. `fix: correct typo`.'
  }

  const prefix = header.slice(0, colon)
  const after = header.slice(colon + 1)

  if (prefix === '') return 'The header must start with a type, e.g. `feat`, `fix` or `docs`.'
  if (/\s/.test(prefix)) {
    return 'No spaces allowed before the colon: write `type(scope): description`.'
  }
  if (prefix.includes('(') || prefix.includes(')')) {
    if (/\(\)/.test(prefix)) return 'The scope cannot be empty: remove `()` or put a noun in it.'
    if (!/^[A-Za-z]+\([^()]+\)!?$/.test(prefix)) {
      return 'The scope must directly follow the type, wrapped in parentheses: `feat(parser): …`.'
    }
  } else if (!/^[A-Za-z]+!?$/.test(prefix)) {
    return 'The type must be a single word made of letters, such as `feat`, `fix` or `docs`.'
  }
  if (after === '') return 'A description must follow the colon.'
  if (!after.startsWith(' ')) return 'Put a space after the colon.'
  if (after.trim() === '') return 'The description cannot be empty.'
  return 'The description must immediately follow `: ` (exactly one space).'
}

/** Returns the list of violations of the Conventional Commits 1.0.0 spec (empty when compliant). */
export function validateConventionalCommit(input: string): string[] {
  const commit = parseCommit(input)
  if (commit.message === '') return ['Write a commit message.']

  const errors: string[] = []
  const lines = commit.message.split('\n')

  if (!commit.headerValid) errors.push(diagnoseHeader(commit.header))

  if (lines.length > 1 && lines[1]!.trim() !== '') {
    errors.push('Leave a blank line between the header and the body.')
  }

  for (const line of lines.slice(1)) {
    const token = /^(breaking[ -]change)\s*:/i.exec(line)?.[1]
    if (token && !BREAKING_TOKEN_RE.test(token)) {
      errors.push('The `BREAKING CHANGE` footer token must be written in uppercase.')
      break
    }
  }

  for (const footer of commit.footers) {
    if (!BREAKING_TOKEN_RE.test(footer.token)) continue
    if (footer.separator !== ': ') {
      errors.push('`BREAKING CHANGE` must be followed by a colon and a space.')
    } else if (footer.value.trim() === '') {
      errors.push('The `BREAKING CHANGE` footer must describe what breaks.')
    }
  }

  return errors
}
