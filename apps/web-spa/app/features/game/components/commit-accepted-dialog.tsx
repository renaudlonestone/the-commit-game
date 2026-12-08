import { PartyPopper } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Link } from 'react-router'

interface CommitAcceptedDialogProps {
  message: string
  solution: string
  nextId: string | null
  onClose: () => void
}

export function CommitAcceptedDialog({
  message,
  solution,
  nextId,
  onClose,
}: CommitAcceptedDialogProps) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    ref.current?.showModal()
  }, [])

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      className="m-auto w-[min(48rem,calc(100vw-2rem))] rounded-xl border border-ide-border bg-ide-panel p-0 text-ide-fg shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm"
    >
      <div className="p-6">
        <h2 className="flex items-center gap-2 text-xl font-semibold text-white">
          <PartyPopper className="size-5 text-git-added" />
          Commit accepted
        </h2>
        <p className="mt-1 text-sm text-ide-muted">
          Every target is green. Compare your message with the reference one: there is more than one
          good answer.
        </p>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {[
            ['Your commit', message],
            ['Reference', solution],
          ].map(([title, text]) => (
            <section key={title} className="min-w-0">
              <h3 className="mb-1.5 text-[11px] font-semibold tracking-wider text-ide-muted uppercase">
                {title}
              </h3>
              <pre className="overflow-x-auto rounded-md bg-ide-bg p-3 font-mono text-[12.5px] leading-5 whitespace-pre-wrap">
                {text}
              </pre>
            </section>
          ))}
        </div>
      </div>

      <footer className="flex justify-end gap-2 border-t border-ide-border px-6 py-4 text-sm">
        <button
          type="button"
          onClick={() => ref.current?.close()}
          className="rounded-md px-3 py-1.5 text-ide-muted hover:bg-ide-raised hover:text-ide-fg"
        >
          Stay here
        </button>
        <Link
          to={nextId ? `/levels/${nextId}` : '/'}
          className="rounded-md bg-ide-accent px-3 py-1.5 font-medium text-white hover:brightness-110"
        >
          {nextId ? 'Next level →' : 'Back to levels'}
        </Link>
      </footer>
    </dialog>
  )
}
