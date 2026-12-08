import { ArrowUp, Gauge, Sparkles } from 'lucide-react'
import { MiniMarkdown } from '@/components/mini-markdown'
import type { Level } from '@/features/levels/levels'
import { PanelHeader } from './panel-header'

export function AgentChat({ conversation }: { conversation: Level['conversation'] }) {
  return (
    <div className="flex h-full flex-col bg-ide-panel">
      <PanelHeader>
        <Sparkles className="size-3.5 text-ide-accent" />
        Agent
      </PanelHeader>

      <ol className="min-h-0 flex-1 space-y-4 overflow-y-auto p-3 text-[13px] leading-relaxed">
        {conversation.map((message, i) => (
          <li key={i} className="animate-message-in" style={{ animationDelay: `${i * 150}ms` }}>
            {message.from === 'user' ? (
              <div className="rounded-lg border border-ide-border bg-ide-raised px-3 py-2">
                <MiniMarkdown text={message.text} />
              </div>
            ) : (
              <div className="flex gap-2">
                <Sparkles className="mt-1 size-3.5 shrink-0 text-ide-accent" />
                <div className="min-w-0 flex-1">
                  <MiniMarkdown text={message.text} />
                </div>
              </div>
            )}
          </li>
        ))}
      </ol>

      <div className="space-y-2 border-t border-ide-border p-3">
        {/* The agent is scripted: the quota notice explains why it won't answer anymore. */}
        <div className="flex gap-2 rounded-lg border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-xs leading-relaxed">
          <Gauge className="mt-0.5 size-3.5 shrink-0 text-amber-400" />
          <p>
            <span className="font-medium text-amber-300">
              You&apos;ve reached your usage limit.
            </span>{' '}
            <span className="text-ide-muted">
              Your token quota resets in 762d 8h 49m. Looks like this commit message is on you!
            </span>
          </p>
        </div>
        <div
          aria-disabled="true"
          className="flex cursor-not-allowed items-center gap-2 rounded-lg border border-ide-border bg-ide-bg px-3 py-2 text-[13px] text-ide-muted/50"
        >
          <span className="flex-1">Usage limit reached</span>
          <ArrowUp className="size-4 opacity-50" />
        </div>
      </div>
    </div>
  )
}
