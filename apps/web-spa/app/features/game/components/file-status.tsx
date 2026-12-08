import { cn } from '@/lib/cn'
import type { DiffFileStatus } from '@/features/levels/parse-diff'

const STATUS: Record<DiffFileStatus, { letter: string; className: string; label: string }> = {
  added: { letter: 'A', className: 'text-git-added', label: 'Added' },
  modified: { letter: 'M', className: 'text-git-modified', label: 'Modified' },
  deleted: { letter: 'D', className: 'text-git-deleted', label: 'Deleted' },
  renamed: { letter: 'R', className: 'text-git-renamed', label: 'Renamed' },
}

export function statusColor(status: DiffFileStatus) {
  return STATUS[status].className
}

export function FileStatusBadge({ status }: { status: DiffFileStatus }) {
  const { letter, className, label } = STATUS[status]
  return (
    <span title={label} className={cn('w-3 shrink-0 text-center font-mono text-xs', className)}>
      {letter}
    </span>
  )
}
