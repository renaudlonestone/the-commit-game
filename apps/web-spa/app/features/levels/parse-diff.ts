/**
 * Minimal parser for `git diff` unified output.
 *
 * It is deliberately lenient so levels stay easy to author in YAML: hunk line
 * counts are only used to drop trailing blank lines, and empty lines inside a
 * hunk are treated as empty context lines (editors tend to strip the leading space).
 */

export type DiffLineType = 'context' | 'add' | 'del'

export interface DiffLine {
  type: DiffLineType
  content: string
  oldNumber: number | null
  newNumber: number | null
}

export interface DiffHunk {
  header: string
  oldStart: number
  oldLines: number
  newStart: number
  newLines: number
  lines: DiffLine[]
}

export type DiffFileStatus = 'added' | 'deleted' | 'modified' | 'renamed'

export interface DiffFile {
  /** Path in the new tree (or old tree for deletions). */
  path: string
  oldPath: string | null
  newPath: string | null
  status: DiffFileStatus
  binary: boolean
  hunks: DiffHunk[]
  additions: number
  deletions: number
}

const FILE_RE = /^diff --git a\/(.+?) b\/(.+)$/
const HUNK_RE = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/

function stripPrefix(path: string): string | null {
  const trimmed = path.split('\t')[0]!.trim()
  if (trimmed === '/dev/null') return null
  return trimmed.replace(/^[ab]\//, '')
}

function finalizeHunk(hunk: DiffHunk) {
  const oldCount = () => hunk.lines.filter((l) => l.type !== 'add').length
  const newCount = () => hunk.lines.filter((l) => l.type !== 'del').length
  // Drop trailing blank context lines that exceed the hunk header counts.
  while (
    hunk.lines.length > 0 &&
    hunk.lines.at(-1)!.type === 'context' &&
    hunk.lines.at(-1)!.content === '' &&
    (oldCount() > hunk.oldLines || newCount() > hunk.newLines)
  ) {
    hunk.lines.pop()
  }
}

function finalizeFile(file: DiffFile) {
  file.hunks.forEach(finalizeHunk)
  file.path = file.newPath ?? file.oldPath ?? file.path
  if (file.oldPath === null) file.status = 'added'
  else if (file.newPath === null) file.status = 'deleted'
  else if (file.status !== 'renamed' && file.oldPath !== file.newPath) file.status = 'renamed'
  const lines = file.hunks.flatMap((h) => h.lines)
  file.additions = lines.filter((l) => l.type === 'add').length
  file.deletions = lines.filter((l) => l.type === 'del').length
}

export function parseUnifiedDiff(input: string): DiffFile[] {
  const files: DiffFile[] = []
  let file: DiffFile | null = null
  let hunk: DiffHunk | null = null
  let oldNumber = 0
  let newNumber = 0

  for (const line of input.replace(/\r\n?/g, '\n').split('\n')) {
    const fileMatch = FILE_RE.exec(line)
    if (fileMatch) {
      file = {
        path: fileMatch[2]!,
        oldPath: fileMatch[1]!,
        newPath: fileMatch[2]!,
        status: 'modified',
        binary: false,
        hunks: [],
        additions: 0,
        deletions: 0,
      }
      files.push(file)
      hunk = null
      continue
    }
    if (!file) continue

    const hunkMatch = HUNK_RE.exec(line)
    if (hunkMatch) {
      oldNumber = Number(hunkMatch[1])
      newNumber = Number(hunkMatch[3])
      hunk = {
        header: line,
        oldStart: oldNumber,
        oldLines: hunkMatch[2] === undefined ? 1 : Number(hunkMatch[2]),
        newStart: newNumber,
        newLines: hunkMatch[4] === undefined ? 1 : Number(hunkMatch[4]),
        lines: [],
      }
      file.hunks.push(hunk)
      continue
    }

    if (!hunk) {
      // Extended header lines, between `diff --git` and the first hunk.
      if (line.startsWith('new file mode')) file.oldPath = null
      else if (line.startsWith('deleted file mode')) file.newPath = null
      else if (line.startsWith('rename from ')) {
        file.oldPath = line.slice('rename from '.length)
        file.status = 'renamed'
      } else if (line.startsWith('rename to ')) file.newPath = line.slice('rename to '.length)
      else if (line.startsWith('--- ')) file.oldPath = stripPrefix(line.slice(4))
      else if (line.startsWith('+++ ')) file.newPath = stripPrefix(line.slice(4))
      else if (line.startsWith('Binary files')) file.binary = true
      continue
    }

    if (line.startsWith('\\')) continue // "\ No newline at end of file"

    const marker = line[0]
    const content = line.slice(1)
    if (marker === '+') {
      hunk.lines.push({ type: 'add', content, oldNumber: null, newNumber: newNumber++ })
    } else if (marker === '-') {
      hunk.lines.push({ type: 'del', content, oldNumber: oldNumber++, newNumber: null })
    } else if (marker === ' ' || line === '') {
      hunk.lines.push({
        type: 'context',
        content,
        oldNumber: oldNumber++,
        newNumber: newNumber++,
      })
    }
  }

  files.forEach(finalizeFile)
  return files
}
