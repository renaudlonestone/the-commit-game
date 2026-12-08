import { z } from 'zod'
import { CHECK_TARGETS } from '@/features/commit/run-checks'

function isValidRegex(pattern: string, flags: string): boolean {
  try {
    new RegExp(pattern, flags)
    return true
  } catch {
    return false
  }
}

export const levelCheckSchema = z
  .object({
    /** What the player sees in the targets list. */
    title: z.string().min(1),
    /** Shown under the target while it fails. */
    hint: z.string().optional(),
    /** Part of the message the pattern is matched against. */
    on: z.enum(CHECK_TARGETS).default('message'),
    pattern: z.string().min(1),
    /** `g` and `y` are not allowed: they make `RegExp.test` stateful. */
    flags: z
      .string()
      .regex(/^[imsu]*$/, 'Only the i, m, s and u flags are supported')
      .default(''),
    /** Pass when the pattern does NOT match. */
    negate: z.boolean().default(false),
  })
  .refine((check) => isValidRegex(check.pattern, check.flags), {
    message: 'Invalid regular expression',
    path: ['pattern'],
  })

export const levelSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/, 'Use kebab-case'),
  title: z.string().min(1),
  difficulty: z.number().int().min(1).max(3),
  project: z.object({
    name: z.string().min(1),
    description: z.string().min(1),
    branch: z.string().default('main'),
  }),
  conversation: z
    .array(
      z.object({
        from: z.enum(['user', 'agent']),
        text: z.string().min(1),
      }),
    )
    .min(1),
  /** Output of `git diff`. */
  changeset: z.string().min(1),
  /** Level-specific checks. The Conventional Commits check is always added first. */
  checks: z.array(levelCheckSchema).default([]),
  /** A reference message that passes every check, revealed once the level is completed. */
  solution: z.string().min(1),
})

export type LevelDefinition = z.output<typeof levelSchema>
