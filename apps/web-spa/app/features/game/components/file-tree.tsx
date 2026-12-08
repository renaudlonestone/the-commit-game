import { ChevronDown, ChevronRight, FileCode2, Folder, FolderOpen } from 'lucide-react'
import { useMemo, useState } from 'react'
import { cn } from '@/lib/cn'
import type { DiffFile } from '@/features/levels/parse-diff'
import { FileStatusBadge, statusColor } from './file-status'

interface FolderNode {
  kind: 'folder'
  name: string
  path: string
  children: TreeNode[]
}
interface FileNode {
  kind: 'file'
  name: string
  file: DiffFile
}
type TreeNode = FolderNode | FileNode

function buildTree(files: DiffFile[]): TreeNode[] {
  const root: FolderNode = { kind: 'folder', name: '', path: '', children: [] }

  for (const file of files) {
    const segments = file.path.split('/')
    const fileName = segments.pop()!
    let folder = root
    for (const segment of segments) {
      let next = folder.children.find(
        (child): child is FolderNode => child.kind === 'folder' && child.name === segment,
      )
      if (!next) {
        next = {
          kind: 'folder',
          name: segment,
          path: folder.path ? `${folder.path}/${segment}` : segment,
          children: [],
        }
        folder.children.push(next)
      }
      folder = next
    }
    folder.children.push({ kind: 'file', name: fileName, file })
  }

  // Like IDEs' "compact folders": merge chains of single-folder directories (src/features/cart).
  const compact = (node: TreeNode): TreeNode => {
    if (node.kind === 'file') return node
    let current = node
    while (current.children.length === 1 && current.children[0]!.kind === 'folder') {
      const child = current.children[0] as FolderNode
      current = { ...child, name: `${current.name}/${child.name}` }
    }
    return { ...current, children: sortNodes(current.children.map(compact)) }
  }

  return sortNodes(root.children.map(compact))
}

/** Folders first, then alphabetical. */
function sortNodes(nodes: TreeNode[]): TreeNode[] {
  return nodes.sort((a, b) =>
    a.kind === b.kind ? a.name.localeCompare(b.name) : a.kind === 'folder' ? -1 : 1,
  )
}

interface FileTreeProps {
  files: DiffFile[]
  selectedPath: string | null
  onSelect: (path: string) => void
}

export function FileTree({ files, selectedPath, onSelect }: FileTreeProps) {
  const tree = useMemo(() => buildTree(files), [files])
  const [collapsed, setCollapsed] = useState<Set<string>>(() => new Set())

  const toggle = (path: string) =>
    setCollapsed((previous) => {
      const next = new Set(previous)
      if (next.has(path)) next.delete(path)
      else next.add(path)
      return next
    })

  const renderNodes = (nodes: TreeNode[], depth: number) =>
    nodes.map((node) => {
      const indent = { paddingLeft: `${depth * 12 + 8}px` }

      if (node.kind === 'folder') {
        const open = !collapsed.has(node.path)
        const Chevron = open ? ChevronDown : ChevronRight
        const Icon = open ? FolderOpen : Folder
        return (
          <li key={`d:${node.path}`}>
            <button
              type="button"
              onClick={() => toggle(node.path)}
              style={indent}
              className="flex h-6 w-full items-center gap-1 pr-2 text-left hover:bg-ide-raised"
            >
              <Chevron className="size-3.5 shrink-0 text-ide-muted" />
              <Icon className="size-4 shrink-0 text-ide-muted" />
              <span className="truncate">{node.name}</span>
            </button>
            {open && <ul>{renderNodes(node.children, depth + 1)}</ul>}
          </li>
        )
      }

      const { file } = node
      const selected = file.path === selectedPath
      return (
        <li key={`f:${file.path}`}>
          <button
            type="button"
            onClick={() => onSelect(file.path)}
            style={{ paddingLeft: `${depth * 12 + 26}px` }}
            title={file.path}
            className={cn(
              'flex h-6 w-full items-center gap-1.5 pr-2 text-left',
              selected ? 'bg-ide-selection' : 'hover:bg-ide-raised',
            )}
          >
            <FileCode2 className="size-4 shrink-0 text-ide-muted" />
            <span
              className={cn(
                'min-w-0 flex-1 truncate',
                statusColor(file.status),
                file.status === 'deleted' && 'line-through',
              )}
            >
              {node.name}
            </span>
            <FileStatusBadge status={file.status} />
          </button>
        </li>
      )
    })

  return <ul className="py-1 text-[13px] select-none">{renderNodes(tree, 0)}</ul>
}
