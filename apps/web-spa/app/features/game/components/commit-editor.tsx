import { Check, GitBranch } from 'lucide-react'
import type { KeyboardEvent } from 'react'
import { cn } from '@/lib/cn'
import { PanelHeader } from './panel-header'

const PLACEHOLDER = `type(scope): description

Optional body explaining what changed and why.

Optional-Footer: value`

interface CommitEditorProps {
  branch: string
  value: string
  onChange: (value: string) => void
  canCommit: boolean
  onCommit: () => void
}

export function CommitEditor({ branch, value, onChange, canCommit, onCommit }: CommitEditorProps) {
  const headerLength = value.split('\n', 1)[0]!.length

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
      event.preventDefault()
      if (canCommit) onCommit()
    }
  }

  return (
    <div className="flex h-full flex-col">
      <PanelHeader
        aside={
          <span className="flex items-center gap-1 font-mono tracking-normal normal-case">
            <GitBranch className="size-3.5" />
            {branch}
          </span>
        }
      >
        Commit message
      </PanelHeader>

      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={PLACEHOLDER}
        spellCheck={false}
        aria-label="Commit message"
        className="min-h-0 flex-1 resize-none bg-ide-bg p-3 font-mono text-[13px] leading-5 outline-none placeholder:text-ide-muted/50"
      />

      <div className="flex h-11 shrink-0 items-center gap-3 border-t border-ide-border px-3 text-xs text-ide-muted">
        <span
          title="Headers are easier to read in logs when kept short: ~50 chars is ideal, 72 is the usual maximum."
          className={cn(
            'font-mono',
            headerLength > 72 ? 'text-git-deleted' : headerLength > 50 && 'text-amber-400',
          )}
        >
          header {headerLength}/72
        </span>
        <span className="ml-auto hidden sm:inline">
          <kbd className="font-sans">⌘</kbd>/<kbd className="font-sans">Ctrl</kbd> + Enter
        </span>
        <button
          type="button"
          onClick={onCommit}
          disabled={!canCommit}
          className="inline-flex items-center gap-1.5 rounded-md bg-ide-accent px-3 py-1.5 text-[13px] font-medium text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:bg-ide-raised disabled:text-ide-muted"
        >
          <Check className="size-4" />
          Commit
        </button>
      </div>
    </div>
  )
}
