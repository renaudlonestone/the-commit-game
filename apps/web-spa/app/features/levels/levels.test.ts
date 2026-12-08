import { describe, expect, it } from 'vitest'
import { runChecks } from '@/features/commit/run-checks'
import { levels, parseLevel } from './levels'

// Guards level authoring: every YAML file in /levels is validated here.
describe('levels', () => {
  it('loads at least one level', () => {
    expect(levels.length).toBeGreaterThan(0)
  })

  describe.each(levels.map((level) => [level.id, level] as const))('%s', (_, level) => {
    it('has a changeset with at least one file', () => {
      expect(level.files.length).toBeGreaterThan(0)
    })

    it('has hunk headers matching their content', () => {
      for (const file of level.files) {
        for (const hunk of file.hunks) {
          const oldCount = hunk.lines.filter((l) => l.type !== 'add').length
          const newCount = hunk.lines.filter((l) => l.type !== 'del').length
          expect([oldCount, newCount], `${file.path} ${hunk.header}`).toEqual([
            hunk.oldLines,
            hunk.newLines,
          ])
        }
      }
    })

    it('has a solution that passes every check', () => {
      const failing = runChecks(level.checks, level.solution).filter((result) => !result.passed)
      expect(failing).toEqual([])
    })
  })
})

describe('parseLevel', () => {
  it('reports schema errors with the file name', () => {
    expect(() => parseLevel('id: Not Kebab', 'levels/broken.yaml', 1)).toThrow(
      /Invalid level levels\/broken\.yaml/,
    )
  })

  it('rejects invalid regular expressions', () => {
    const source = `
id: broken
title: Broken
difficulty: 1
project: { name: p, description: d }
conversation: [{ from: agent, text: hi }]
changeset: "diff --git a/a b/a"
solution: "fix: a"
checks: [{ title: t, pattern: "(" }]
`
    expect(() => parseLevel(source, 'broken.yaml', 1)).toThrow(/Invalid regular expression/)
  })
})
