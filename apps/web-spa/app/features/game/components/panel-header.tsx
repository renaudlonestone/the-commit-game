import type { ReactNode } from 'react'

export function PanelHeader({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="flex h-9 shrink-0 items-center gap-2 border-b border-ide-border px-3 text-[11px] font-semibold tracking-wider text-ide-muted uppercase">
      <span className="flex min-w-0 flex-1 items-center gap-2">{children}</span>
      {aside}
    </div>
  )
}
