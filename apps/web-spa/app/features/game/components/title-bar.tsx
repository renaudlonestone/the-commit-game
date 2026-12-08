import { ChevronLeft, ChevronRight, GitCommitHorizontal } from 'lucide-react'
import { Link } from 'react-router'
import { cn } from '@/lib/cn'
import type { Level } from '@/features/levels/levels'

interface TitleBarProps {
  level: Level
  levelCount: number
  previousId: string | null
  nextId: string | null
}

function NavLink({
  to,
  label,
  children,
}: {
  to: string | null
  label: string
  children: React.ReactNode
}) {
  const className = 'grid size-7 place-items-center rounded-md'
  if (!to) return <span className={cn(className, 'opacity-30')}>{children}</span>
  return (
    <Link
      to={`/levels/${to}`}
      aria-label={label}
      title={label}
      className={cn(className, 'hover:bg-ide-raised')}
    >
      {children}
    </Link>
  )
}

export function TitleBar({ level, levelCount, previousId, nextId }: TitleBarProps) {
  return (
    <header className="flex h-10 shrink-0 items-center gap-3 border-b border-ide-border bg-ide-panel px-3 text-[13px]">
      <Link
        to="/"
        className="flex items-center gap-1.5 font-semibold text-white hover:text-ide-accent"
      >
        <GitCommitHorizontal className="size-4 text-ide-accent" />
        The Commit Game
      </Link>
      <span className="text-ide-border">/</span>
      <span className="font-mono text-ide-muted" title={level.project.description}>
        {level.project.name}
      </span>
      <span className="text-ide-border">/</span>
      <span className="truncate">
        <span className="text-ide-muted">
          Level {level.number}/{levelCount} ·{' '}
        </span>
        {level.title}
      </span>
      <nav className="ml-auto flex items-center gap-1 text-ide-muted">
        <NavLink to={previousId} label="Previous level">
          <ChevronLeft className="size-4" />
        </NavLink>
        <NavLink to={nextId} label="Next level">
          <ChevronRight className="size-4" />
        </NavLink>
      </nav>
    </header>
  )
}
