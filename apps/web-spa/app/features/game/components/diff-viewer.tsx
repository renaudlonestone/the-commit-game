import { Fragment } from 'react'
import { cn } from '@/lib/cn'
import type { DiffFile, DiffLineType } from '@/features/levels/parse-diff'
import { FileStatusBadge } from './file-status'

const ROW: Record<DiffLineType, { row: string; gutter: string; marker: string }> = {
  context: { row: '', gutter: '', marker: ' ' },
  add: { row: 'bg-diff-add', gutter: 'bg-diff-add-gutter', marker: '+' },
  del: { row: 'bg-diff-del', gutter: 'bg-diff-del-gutter', marker: '-' },
}

export function DiffViewer({ file }: { file: DiffFile | undefined }) {
  if (!file) {
    return (
      <div className="grid h-full place-items-center text-sm text-ide-muted">
        Select a file to review its changes
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-9 shrink-0 items-center gap-2 border-b border-ide-border bg-ide-panel px-3 font-mono text-xs">
        <FileStatusBadge status={file.status} />
        <span className="truncate text-ide-fg">
          {file.status === 'renamed' ? `${file.oldPath} → ${file.newPath}` : file.path}
        </span>
        <span className="ml-auto shrink-0 text-git-added">+{file.additions}</span>
        <span className="shrink-0 text-git-deleted">−{file.deletions}</span>
      </div>

      <div className="min-h-0 flex-1 overflow-auto">
        {file.binary ? (
          <p className="p-4 text-sm text-ide-muted">Binary file not shown.</p>
        ) : (
          <table className="min-w-full border-collapse font-mono text-[12.5px] leading-5">
            <tbody>
              {file.hunks.map((hunk, h) => (
                <Fragment key={h}>
                  <tr className="bg-diff-hunk text-ide-muted">
                    {/* pl-25 aligns the header with the code column (gutters: 2.5 + 2.5 + 1.25rem). */}
                    <td colSpan={4} className="py-1 pr-6 pl-25 whitespace-pre">
                      {hunk.header}
                    </td>
                  </tr>
                  {hunk.lines.map((line, i) => {
                    const style = ROW[line.type]
                    return (
                      <tr key={i} className={style.row}>
                        <td
                          className={cn(
                            'w-10 min-w-10 pr-2 text-right align-top text-ide-muted/60 select-none',
                            style.gutter,
                          )}
                        >
                          {line.oldNumber}
                        </td>
                        <td
                          className={cn(
                            'w-10 min-w-10 pr-2 text-right align-top text-ide-muted/60 select-none',
                            style.gutter,
                          )}
                        >
                          {line.newNumber}
                        </td>
                        <td className="w-5 min-w-5 text-center align-top text-ide-muted select-none">
                          {style.marker}
                        </td>
                        <td className="pr-6 whitespace-pre">{line.content || ' '}</td>
                      </tr>
                    )
                  })}
                </Fragment>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
