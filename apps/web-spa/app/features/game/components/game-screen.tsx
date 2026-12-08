import { FileDiff } from 'lucide-react'
import { useMemo, useState } from 'react'
import { runChecks } from '@/features/commit/run-checks'
import type { Level } from '@/features/levels/levels'
import { loadDraft, markLevelCompleted, saveDraft } from '@/features/progress/progress-store'
import { ReferencePanel, ReferenceStripe } from '@/features/reference/reference-panel'
import { useReferencePanel } from '@/features/reference/use-reference-panel'
import { AgentChat } from './agent-chat'
import { CommitAcceptedDialog } from './commit-accepted-dialog'
import { CommitEditor } from './commit-editor'
import { DiffViewer } from './diff-viewer'
import { FileTree } from './file-tree'
import { PanelHeader } from './panel-header'
import { TargetsList } from './targets-list'
import { TitleBar } from './title-bar'

interface GameScreenProps {
  level: Level
  levelCount: number
  previousId: string | null
  nextId: string | null
}

export function GameScreen({ level, levelCount, previousId, nextId }: GameScreenProps) {
  const [selectedPath, setSelectedPath] = useState(level.files[0]?.path ?? null)
  const [message, setMessage] = useState(() => loadDraft(level.id))
  const [accepted, setAccepted] = useState(false)
  const reference = useReferencePanel()

  const results = useMemo(() => runChecks(level.checks, message), [level.checks, message])
  const allPassed = results.every((result) => result.passed)
  const selectedFile = level.files.find((file) => file.path === selectedPath)
  const totals = level.files.reduce(
    (sum, file) => ({ add: sum.add + file.additions, del: sum.del + file.deletions }),
    { add: 0, del: 0 },
  )

  const handleChange = (value: string) => {
    setMessage(value)
    saveDraft(level.id, value)
  }

  const handleCommit = () => {
    if (!allPassed) return
    markLevelCompleted(level.id, message.trim())
    setAccepted(true)
  }

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <TitleBar level={level} levelCount={levelCount} previousId={previousId} nextId={nextId} />

      <div className="flex min-h-0 flex-1">
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Review: changed files | diff | agent */}
          <div className="flex min-h-0 flex-1">
            <aside className="flex w-64 shrink-0 flex-col border-r border-ide-border bg-ide-panel">
              <PanelHeader
                aside={
                  <span className="font-mono tracking-normal">
                    <span className="text-git-added">+{totals.add}</span>{' '}
                    <span className="text-git-deleted">−{totals.del}</span>
                  </span>
                }
              >
                <FileDiff className="size-3.5" />
                Changes · {level.files.length}
              </PanelHeader>
              <div className="min-h-0 flex-1 overflow-y-auto">
                <FileTree
                  files={level.files}
                  selectedPath={selectedPath}
                  onSelect={setSelectedPath}
                />
              </div>
            </aside>

            <main className="min-w-0 flex-1">
              <DiffViewer file={selectedFile} />
            </main>

            <aside className="w-[22rem] shrink-0 border-l border-ide-border">
              <AgentChat conversation={level.conversation} />
            </aside>
          </div>

          {/* Commit: message input | targets */}
          <div className="flex h-72 shrink-0 border-t border-ide-border">
            <section className="min-w-0 flex-1">
              <CommitEditor
                branch={level.project.branch}
                value={message}
                onChange={handleChange}
                canCommit={allPassed}
                onCommit={handleCommit}
              />
            </section>
            <aside className="w-[26rem] shrink-0 border-l border-ide-border bg-ide-panel">
              <TargetsList results={results} pristine={message.trim() === ''} />
            </aside>
          </div>
        </div>

        {/* Foldable tool window, like an IDE's right-hand stripe */}
        {reference.open && <ReferencePanel onClose={reference.toggle} />}
        <ReferenceStripe open={reference.open} onToggle={reference.toggle} />
      </div>

      {accepted && (
        <CommitAcceptedDialog
          message={message.trim()}
          solution={level.solution.trim()}
          nextId={nextId}
          onClose={() => setAccepted(false)}
        />
      )}
    </div>
  )
}
