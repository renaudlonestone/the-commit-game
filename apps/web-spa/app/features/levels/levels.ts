import { parse } from 'yaml'
import { z } from 'zod'
import type { RegexCheck } from '@/features/commit/run-checks'
import { levelSchema } from './level-schema'
import type { LevelDefinition } from './level-schema'
import { parseUnifiedDiff } from './parse-diff'
import type { DiffFile } from './parse-diff'

export interface Level extends Omit<LevelDefinition, 'checks'> {
  /** 1-based position in the campaign. */
  number: number
  files: DiffFile[]
  checks: RegexCheck[]
}

/** Parses and validates a level YAML document. Throws a readable error on invalid input. */
export function parseLevel(source: string, fileName: string, number: number): Level {
  const result = levelSchema.safeParse(parse(source))
  if (!result.success) {
    throw new Error(`Invalid level ${fileName}:\n${z.prettifyError(result.error)}`)
  }
  const { checks, ...level } = result.data
  return {
    ...level,
    number,
    files: parseUnifiedDiff(level.changeset),
    checks: checks.map((check, index) => ({ ...check, id: `${level.id}-${index}` })),
  }
}

// Levels are plain YAML files bundled at build time, played in file name order.
const sources = import.meta.glob<string>('/levels/*.yaml', {
  query: '?raw',
  import: 'default',
  eager: true,
})

export const levels: Level[] = Object.entries(sources)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([path, source], index) => parseLevel(source, path, index + 1))

const duplicate = levels.find((level, i) => levels.findIndex((l) => l.id === level.id) !== i)
if (duplicate) throw new Error(`Duplicate level id "${duplicate.id}"`)

export function getLevel(id: string | undefined): Level | undefined {
  return levels.find((level) => level.id === id)
}
