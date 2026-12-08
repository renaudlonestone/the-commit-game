import { CircleCheck, GitCommitHorizontal, Play } from 'lucide-react'
import { Link } from 'react-router'
import { cn } from '@/lib/cn'
import { levels } from '@/features/levels/levels'
import { resetProgress, useProgress } from '@/features/progress/progress-store'

export function meta() {
  return [{ title: 'The Commit Game' }]
}

const GITHUB_URL = 'https://github.com/renaudlonestone/the-commit-game'

// lucide-react no longer ships brand icons, so the GitHub mark is inlined.
function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  )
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
        <div className="mb-3 flex items-center justify-between gap-4">
          <p className="flex items-center gap-2 font-mono text-sm text-ide-muted">
            <GitCommitHorizontal className="size-4 text-ide-accent" />
            git commit -m &quot;…&quot;
          </p>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 text-sm text-ide-muted hover:text-ide-fg"
          >
            <GitHubIcon className="size-4" />
            GitHub
          </a>
        </div>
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
