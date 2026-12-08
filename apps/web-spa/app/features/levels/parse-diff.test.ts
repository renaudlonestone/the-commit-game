import { describe, expect, it } from 'vitest'
import { parseUnifiedDiff } from './parse-diff'

const diff = `diff --git a/src/a.ts b/src/a.ts
index 1111111..2222222 100644
--- a/src/a.ts
+++ b/src/a.ts
@@ -1,4 +1,4 @@ header context
 one

-two
+deux
 three
diff --git a/src/new.ts b/src/new.ts
new file mode 100644
index 0000000..3333333
--- /dev/null
+++ b/src/new.ts
@@ -0,0 +1,2 @@
+hello
+world
\\ No newline at end of file
diff --git a/old.ts b/old.ts
deleted file mode 100644
index 4444444..0000000
--- a/old.ts
+++ /dev/null
@@ -1 +0,0 @@
-bye
diff --git a/from.ts b/to.ts
similarity index 100%
rename from from.ts
rename to to.ts
`

describe('parseUnifiedDiff', () => {
  const files = parseUnifiedDiff(diff)

  it('parses every file with its status', () => {
    expect(files.map((f) => [f.path, f.status])).toEqual([
      ['src/a.ts', 'modified'],
      ['src/new.ts', 'added'],
      ['old.ts', 'deleted'],
      ['to.ts', 'renamed'],
    ])
  })

  it('numbers lines and keeps blank context lines', () => {
    const [hunk] = files[0]!.hunks
    expect(hunk!.lines).toEqual([
      { type: 'context', content: 'one', oldNumber: 1, newNumber: 1 },
      { type: 'context', content: '', oldNumber: 2, newNumber: 2 },
      { type: 'del', content: 'two', oldNumber: 3, newNumber: null },
      { type: 'add', content: 'deux', oldNumber: null, newNumber: 3 },
      { type: 'context', content: 'three', oldNumber: 4, newNumber: 4 },
    ])
  })

  it('counts additions and deletions', () => {
    expect(files.map((f) => [f.additions, f.deletions])).toEqual([
      [1, 1],
      [2, 0],
      [0, 1],
      [0, 0],
    ])
  })

  it('ignores the "no newline" marker and trailing blank lines', () => {
    expect(files[1]!.hunks[0]!.lines.map((l) => l.content)).toEqual(['hello', 'world'])
  })
})
