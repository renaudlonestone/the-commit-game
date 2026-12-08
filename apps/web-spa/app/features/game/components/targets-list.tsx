import { Circle, CircleCheck, CircleX, Target } from 'lucide-react'
import { cn } from '@/lib/cn'
import { MiniMarkdown } from '@/components/mini-markdown'
import type { CheckResult } from '@/features/commit/run-checks'
import { PanelHeader } from './panel-header'

interface TargetsListProps {
  results: CheckResult[]
  /** Until the player types something, targets are shown as pending rather than failed. */
  pristine: boolean
}

export function TargetsList({ results, pristine }: TargetsListProps) {
  const passed = results.filter((result) => result.passed).length

  return (
    <div className="flex h-full flex-col">
      <PanelHeader
        aside={
          <span className={cn(passed === results.length && 'text-git-added')}>
            {passed}/{results.length}
          </span>
        }
      >
        <Target className="size-3.5" />
        Targets
      </PanelHeader>

      <ul className="min-h-0 flex-1 space-y-0.5 overflow-y-auto p-2 text-[13px]">
        {results.map((result) => {
          const state = result.passed ? 'passed' : pristine ? 'pending' : 'failed'
          const Icon = { passed: CircleCheck, failed: CircleX, pending: Circle }[state]
          return (
            <li key={result.id} className="rounded-md px-2 py-1.5">
              <div className="flex items-start gap-2">
                <Icon
                  className={cn(
                    'mt-0.5 size-4 shrink-0 transition-colors',
                    state === 'passed' && 'text-git-added',
                    state === 'failed' && 'text-git-deleted',
                    state === 'pending' && 'text-ide-muted',
                  )}
                />
                <div className={cn('min-w-0', state === 'passed' && 'text-ide-muted')}>
                  <MiniMarkdown text={result.title} />
                </div>
              </div>
              {state === 'failed' && result.details.length > 0 && (
                <div className="mt-1 ml-6 space-y-1 text-xs text-ide-muted">
                  {result.details.map((detail) => (
                    <MiniMarkdown key={detail} text={detail} />
                  ))}
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
