import { CircleCheck, GitCommitHorizontal, Play } from 'lucide-react'
import { Link } from 'react-router'
import { cn } from '@/lib/cn'
import { levels } from '@/features/levels/levels'
import { resetProgress, useProgress } from '@/features/progress/progress-store'

export function meta() {
  return [{ title: 'The Commit Game' }]
}

function Difficulty({ value }: { value: number }) {
  return (
    <span className="flex gap-0.5" title={`Difficulty ${value}/3`}>
      {[1, 2, 3].map((n) => (
        <span
          key={n}
          className={cn('size-1.5 rounded-full', n <= value ? 'bg-ide-accent' : 'bg-ide-border')}
        />
      ))}
    </span>
  )
}

export default function HomePage() {
  const progress = useProgress()
  const completedCount = levels.filter((level) => progress[level.id]).length
  const nextLevel = levels.find((level) => !progress[level.id]) ?? levels[0]

  return (
    <main className="mx-auto flex min-h-dvh max-w-4xl flex-col px-6 py-16">
      <header className="mb-12">
        <p className="mb-3 flex items-center gap-2 font-mono text-sm text-ide-muted">
          <GitCommitHorizontal className="size-4 text-ide-accent" />
          git commit -m &quot;…&quot;
        </p>
        <h1 className="text-4xl font-bold tracking-tight text-white">The Commit Game</h1>
        <p className="mt-4 max-w-2xl text-lg text-ide-muted">
          Review a changeset, read what your coding agent has to say, then write the commit message
          that hits every target. Every message must follow{' '}
          <a
            href="https://www.conventionalcommits.org/en/v1.0.0/"
            target="_blank"
            rel="noreferrer"
            className="text-ide-accent hover:underline"
          >
            Conventional Commits 1.0.0
          </a>
          .
        </p>
        <div className="mt-8 flex items-center gap-4">
          {nextLevel && (
            <Link
              to={`/levels/${nextLevel.id}`}
              className="inline-flex items-center gap-2 rounded-md bg-ide-accent px-4 py-2 font-medium text-white hover:brightness-110"
            >
              <Play className="size-4" />
              {completedCount === 0 ? 'Start playing' : 'Continue'}
            </Link>
          )}
          <span className="text-sm text-ide-muted">
            {completedCount}/{levels.length} levels completed
          </span>
          {completedCount > 0 && (
            <button
              type="button"
              onClick={resetProgress}
              className="ml-auto text-sm text-ide-muted hover:text-ide-fg"
            >
              Reset progress
            </button>
          )}
        </div>
      </header>

      <ol className="grid gap-3">
        {levels.map((level) => {
          const done = Boolean(progress[level.id])
          return (
            <li key={level.id}>
              <Link
                to={`/levels/${level.id}`}
                className="group flex items-center gap-4 rounded-lg border border-ide-border bg-ide-panel px-5 py-4 transition hover:border-ide-accent"
              >
                <span className="w-8 font-mono text-sm text-ide-muted">
                  {String(level.number).padStart(2, '0')}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-medium text-white">{level.title}</span>
                  <span className="block truncate text-sm text-ide-muted">
                    <span className="font-mono">{level.project.name}</span> —{' '}
                    {level.project.description}
                  </span>
                </span>
                <Difficulty value={level.difficulty} />
                <CircleCheck
                  className={cn('size-5', done ? 'text-git-added' : 'text-ide-border')}
                  aria-label={done ? 'Completed' : 'Not completed'}
                />
              </Link>
            </li>
          )
        })}
      </ol>
    </main>
  )
}
