import type { ReactNode } from 'react'

type Block =
  | { kind: 'paragraph'; text: string }
  | { kind: 'list'; items: string[] }
  | { kind: 'code'; text: string }

const LIST_ITEM_RE = /^\s*[-*] /
const INLINE_RE = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g

function parseBlocks(text: string): Block[] {
  const lines = text.replace(/\r\n?/g, '\n').trim().split('\n')
  const blocks: Block[] = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i]!
    if (line.startsWith('```')) {
      const code: string[] = []
      i++
      while (i < lines.length && !lines[i]!.startsWith('```')) code.push(lines[i++]!)
      i++
      blocks.push({ kind: 'code', text: code.join('\n') })
    } else if (LIST_ITEM_RE.test(line)) {
      const items: string[] = []
      while (i < lines.length && LIST_ITEM_RE.test(lines[i]!)) {
        items.push(lines[i++]!.replace(LIST_ITEM_RE, ''))
      }
      blocks.push({ kind: 'list', items })
    } else if (line.trim() === '') {
      i++
    } else {
      const paragraph: string[] = []
      while (
        i < lines.length &&
        lines[i]!.trim() !== '' &&
        !lines[i]!.startsWith('```') &&
        !LIST_ITEM_RE.test(lines[i]!)
      ) {
        paragraph.push(lines[i++]!)
      }
      blocks.push({ kind: 'paragraph', text: paragraph.join(' ') })
    }
  }
  return blocks
}

function renderInline(text: string): ReactNode[] {
  return text.split(INLINE_RE).map((part, i) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code key={i} className="rounded bg-ide-raised px-1 py-px font-mono text-[0.85em]">
          {part.slice(1, -1)}
        </code>
      )
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={i} className="font-semibold text-white">
          {part.slice(2, -2)}
        </strong>
      )
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return <em key={i}>{part.slice(1, -1)}</em>
    }
    return part
  })
}

/** Inline-only variant: `code`, **bold** and *italic*, without block wrappers. */
export function InlineMarkdown({ text }: { text: string }) {
  return <>{renderInline(text)}</>
}

/** Tiny, safe markdown subset for the fake agent conversation: paragraphs, lists, code, emphasis. */
export function MiniMarkdown({ text }: { text: string }) {
  return (
    <div className="space-y-2">
      {parseBlocks(text).map((block, i) => {
        switch (block.kind) {
          case 'paragraph':
            return <p key={i}>{renderInline(block.text)}</p>
          case 'list':
            return (
              <ul key={i} className="list-disc space-y-1 pl-5 marker:text-ide-muted">
                {block.items.map((item, j) => (
                  <li key={j}>{renderInline(item)}</li>
                ))}
              </ul>
            )
          case 'code':
            return (
              <pre
                key={i}
                className="overflow-x-auto rounded-md bg-ide-bg p-2 font-mono text-[0.8rem] leading-5"
              >
                {block.text}
              </pre>
            )
        }
      })}
    </div>
  )
}
