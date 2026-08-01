"use client"

import { useMemo, useState } from "react"
import { ChevronDown, ChevronRight, Copy, FileCode2, FileJson, FileText, Folder, FolderOpen, Search } from "lucide-react"

import type { FileTreeNode } from "@/lib/file-api"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Input } from "@/components/ui/input"
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from "@/components/ui/context-menu"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Skeleton } from "@/components/ui/skeleton"
import { FileExplorerActions } from "@/components/workspace/file-explorer-actions"

type FileExplorerProps = {
  error: string | null
  isLoading: boolean
  onCreate: (path: string, kind: "file" | "directory") => Promise<boolean>
  onDelete: (path: string) => Promise<boolean>
  onRename: (path: string, newPath: string) => Promise<boolean>
  onSelect: (path: string) => void
  selectedPath: string | null
  tree: FileTreeNode[]
}

export function FileExplorer({ error, isLoading, onCreate, onDelete, onRename, onSelect, selectedPath, tree }: FileExplorerProps) {
  const [expanded, setExpanded] = useState<Set<string>>(new Set())
  const [query, setQuery] = useState("")
  const filteredTree = useMemo(() => filterTree(tree, query), [query, tree])

  if (isLoading) {
    return (
      <div className="space-y-3 p-3">
        {Array.from({ length: 6 }, (_, index) => <Skeleton className="h-7 w-full" key={index} />)}
      </div>
    )
  }

  if (error) {
    return (
      <Alert className="m-3" variant="destructive">
        <AlertTitle>Files unavailable</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-9 shrink-0 items-center justify-between px-3 text-[10px] font-semibold tracking-[0.18em] text-[#8b8b8b]">
        <span>EXPLORER</span>
        <span className="font-mono tracking-normal text-[#555]">{tree.length} roots</span>
      </div>
      <FileExplorerActions onCreate={onCreate} onDelete={onDelete} onRename={onRename} selectedPath={selectedPath} />
      <div className="p-2">
        <div className="relative">
          <Search className="absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-[#666]" aria-hidden="true" />
          <Input aria-label="Search files" className="h-7 border-[#292929] bg-[#0b0b0b] pl-8 text-xs" onChange={(event) => setQuery(event.target.value)} placeholder="Search files" value={query} />
        </div>
      </div>
      <ScrollArea className="min-h-0 flex-1 pr-2">
        {!tree.length ? (
          <Empty className="min-h-48 border-0">
            <EmptyHeader>
              <EmptyMedia variant="icon"><Folder aria-hidden="true" /></EmptyMedia>
              <EmptyTitle>Workspace is empty</EmptyTitle>
              <EmptyDescription>Create a file to start building.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : !filteredTree.length ? (
          <Empty className="min-h-48 border-0"><EmptyTitle>No files found</EmptyTitle><EmptyDescription>Try another search.</EmptyDescription></Empty>
        ) : (
          <div className="space-y-0.5 p-2" role="tree" aria-label="Project files">
          {filteredTree.map((node) => (
            <TreeNode
              expanded={expanded}
              key={node.path}
              node={node}
              onSelect={onSelect}
              selectedPath={selectedPath}
              setExpanded={setExpanded}
            />
          ))}
          </div>
        )}
      </ScrollArea>
    </div>
  )
}

function TreeNode({
  expanded,
  node,
  onSelect,
  selectedPath,
  setExpanded,
}: {
  expanded: Set<string>
  node: FileTreeNode
  onSelect: (path: string) => void
  selectedPath: string | null
  setExpanded: (value: Set<string>) => void
}) {
  const isExpanded = expanded.has(node.path)
  const isSelected = node.kind === "file" && selectedPath === node.path

  function toggleDirectory() {
    const next = new Set(expanded)
    if (isExpanded) next.delete(node.path)
    else next.add(node.path)
    setExpanded(next)
  }

  return (
    <div
      aria-expanded={node.kind === "directory" ? isExpanded : undefined}
      aria-selected={isSelected}
      role="treeitem"
    >
      <ContextMenu>
        <ContextMenuTrigger className="block w-full">
          <Button
            aria-current={isSelected ? "page" : undefined}
            className="w-full justify-start gap-1.5 font-normal"
            onClick={node.kind === "directory" ? toggleDirectory : () => onSelect(node.path)}
            size="sm"
            variant={isSelected ? "secondary" : "ghost"}
          >
            {node.kind === "directory" ? (
              isExpanded ? <ChevronDown aria-hidden="true" /> : <ChevronRight aria-hidden="true" />
            ) : <span className="size-4" />}
            {node.kind === "directory" ? (
              isExpanded ? <FolderOpen aria-hidden="true" /> : <Folder aria-hidden="true" />
            ) : fileIcon(node.name)}
            <span className="truncate">{node.name}</span>
          </Button>
        </ContextMenuTrigger>
        <ContextMenuContent>
          {node.kind === "file" ? <ContextMenuItem onClick={() => onSelect(node.path)}><FileCode2 aria-hidden="true" />Open</ContextMenuItem> : null}
          <ContextMenuItem onClick={() => void navigator.clipboard?.writeText(node.path)}><Copy aria-hidden="true" />Copy path</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
      {node.kind === "directory" && isExpanded && node.children?.length ? (
        <div className="ml-4 border-l pl-1" role="group">
          {node.children.map((child) => (
            <TreeNode
              expanded={expanded}
              key={child.path}
              node={child}
              onSelect={onSelect}
              selectedPath={selectedPath}
              setExpanded={setExpanded}
            />
          ))}
        </div>
      ) : null}
    </div>
  )
}

function filterTree(nodes: FileTreeNode[], query: string): FileTreeNode[] {
  const normalizedQuery = query.trim().toLowerCase()
  if (!normalizedQuery) return nodes

  return nodes.flatMap((node) => {
    if (node.kind === "file") return node.name.toLowerCase().includes(normalizedQuery) ? [node] : []
    const children = filterTree(node.children ?? [], normalizedQuery)
    return node.name.toLowerCase().includes(normalizedQuery) || children.length ? [{ ...node, children }] : []
  })
}

function fileIcon(name: string) {
  if (name.endsWith(".json")) return <FileJson aria-hidden="true" />
  if (name.endsWith(".md") || name.endsWith(".txt")) return <FileText aria-hidden="true" />
  return <FileCode2 aria-hidden="true" />
}
