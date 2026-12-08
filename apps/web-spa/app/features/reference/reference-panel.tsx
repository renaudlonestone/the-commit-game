import { BookOpen, Minus } from 'lucide-react'
import { cn } from '@/lib/cn'
import { PanelHeader } from '@/features/game/components/panel-header'
import { CommitReference } from './commit-reference'

export function ReferencePanel({ onClose }: { onClose: () => void }) {
  return (
    <aside className="flex w-[22rem] shrink-0 flex-col border-l border-ide-border bg-ide-panel">
      <PanelHeader
        aside={
          <button
            type="button"
            onClick={onClose}
            aria-label="Fold the reference"
            title="Fold"
            className="grid size-6 place-items-center rounded hover:bg-ide-raised hover:text-ide-fg"
          >
            <Minus className="size-3.5" />
          </button>
        }
      >
        <BookOpen className="size-3.5" />
        Reference
      </PanelHeader>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <CommitReference />
      </div>
    </aside>
  )
}

/** Vertical tool window bar on the right edge of the screen. */
export function ReferenceStripe({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  return (
    <nav className="flex w-7 shrink-0 flex-col items-center border-l border-ide-border bg-ide-panel py-2">
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={open}
        title={open ? 'Fold the reference' : 'Open the Conventional Commits reference'}
        className={cn(
          'flex flex-col items-center gap-1.5 rounded px-1 py-2 text-[11px] font-medium text-ide-muted hover:bg-ide-raised hover:text-ide-fg',
          open && 'bg-ide-selection text-ide-fg hover:bg-ide-selection',
        )}
      >
        <BookOpen className="size-3.5" />
        <span className="[writing-mode:vertical-rl]">Reference</span>
      </button>
    </nav>
  )
}
