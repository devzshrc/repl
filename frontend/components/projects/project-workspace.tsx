"use client"

import { useEffect, useMemo, useState, type ReactNode } from "react"
import Link from "next/link"
import { useDefaultLayout } from "react-resizable-panels"
import { ArrowLeft, Check, GitBranch, Play, Search, Settings, Share2, Sparkles } from "lucide-react"

import { useProject } from "@/hooks/use-project"
import { useProjectFiles } from "@/hooks/use-project-files"
import { useProjectPreview } from "@/hooks/use-project-preview"
import { useProjectTerminal } from "@/hooks/use-project-terminal"
import type { FileTreeNode } from "@/lib/file-api"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable"
import { Separator } from "@/components/ui/separator"
import { FileExplorer } from "@/components/workspace/file-explorer"
import { FilePreview } from "@/components/workspace/file-preview"
import { PreviewPanel } from "@/components/workspace/preview-panel"
import { RuntimePanel } from "@/components/workspace/runtime-panel"
import { FileCommandPalette } from "@/components/workspace/file-command-palette"

export function ProjectWorkspace({ projectId }: { projectId: string }) {
  const { error, isLoading, project } = useProject(projectId)
  const files = useProjectFiles(projectId)
  const terminal = useProjectTerminal(projectId)
  const preview = useProjectPreview(projectId)
  const [shared, setShared] = useState(false)
  const [fileSearchOpen, setFileSearchOpen] = useState(false)
  const allFilePaths = useMemo(() => flattenFilePaths(files.tree), [files.tree])
  const verticalLayout = useDefaultLayout({ id: "forge-vertical-v2", panelIds: ["main", "runtime"] })
  const horizontalLayout = useDefaultLayout({ id: "forge-horizontal-v2", panelIds: ["explorer", "editor", "preview"] })

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && (event.key.toLowerCase() === "p" || event.key.toLowerCase() === "f")) {
        event.preventDefault()
        setFileSearchOpen(true)
      }
    }
    window.addEventListener("keydown", handleShortcut)
    return () => window.removeEventListener("keydown", handleShortcut)
  }, [])

  if (isLoading) return <WorkspaceState label="Loading workspace..." />

  if (error || !project) {
    return (
      <WorkspaceState>
        <Alert variant="destructive">
          <AlertTitle>Project unavailable</AlertTitle>
          <AlertDescription>{error ?? "Project not found."}</AlertDescription>
        </Alert>
      </WorkspaceState>
    )
  }

  async function shareWorkspace() {
    await navigator.clipboard?.writeText(window.location.href)
    setShared(true)
    window.setTimeout(() => setShared(false), 1600)
  }

  return (
    <main className="flex h-dvh min-h-0 flex-col overflow-hidden bg-[#0b0b0b] text-[#e5e5e5]">
      <header className="flex h-12 shrink-0 items-center justify-between border-b border-[#222] bg-[#0f0f0f] px-3 text-sm">
        <div className="flex min-w-0 items-center gap-2">
          <Button aria-label="Back to projects" render={<Link href="/" />} size="icon-sm" variant="ghost">
            <ArrowLeft aria-hidden="true" />
          </Button>
          <Separator className="h-5 bg-[#292929]" orientation="vertical" />
          <div className="flex min-w-0 items-center gap-2">
            <div className="flex size-6 shrink-0 items-center justify-center rounded bg-violet-500/20 text-violet-300">
              <Sparkles className="size-3.5" aria-hidden="true" />
            </div>
            <span className="truncate font-medium">{project.name}</span>
          </div>
          <Badge className="hidden gap-1 border-[#2a2a2a] bg-transparent font-mono text-[10px] text-[#8b8b8b] sm:flex" variant="outline">
            <GitBranch className="size-3" aria-hidden="true" />main
          </Badge>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="hidden items-center gap-1.5 px-2 text-xs text-[#8b8b8b] md:flex">
            <span className={`size-1.5 rounded-full ${files.isDirty ? "bg-amber-400" : "bg-emerald-400"}`} />
            {files.isDirty ? "Unsaved" : "Saved"}
          </span>
          <Badge className="hidden border-emerald-500/20 bg-emerald-500/10 text-[10px] text-emerald-300 sm:flex" variant="outline">
            {preview.preview.status === "running" ? "Running" : project.status}
          </Badge>
          <Button disabled={preview.isStarting} onClick={() => void preview.start()} size="sm" variant="secondary">
            <Play aria-hidden="true" />Run
          </Button>
          <Button aria-label="Search files" className="hidden md:inline-flex" onClick={() => setFileSearchOpen(true)} size="icon-sm" variant="ghost">
            <Search aria-hidden="true" />
          </Button>
          <Button className="hidden md:inline-flex" disabled variant="outline" size="sm">Deploy</Button>
          <Button aria-label={shared ? "Workspace link copied" : "Share workspace"} onClick={() => void shareWorkspace()} size="icon-sm" variant="ghost">
            {shared ? <Check aria-hidden="true" /> : <Share2 aria-hidden="true" />}
          </Button>
          <Button aria-label="Workspace settings" size="icon-sm" variant="ghost">
            <Settings aria-hidden="true" />
          </Button>
        </div>
      </header>

      <ResizablePanelGroup className="min-h-0 flex-1" defaultLayout={verticalLayout.defaultLayout ?? { main: 72, runtime: 28 }} id="forge-vertical-v2" onLayoutChanged={verticalLayout.onLayoutChanged} orientation="vertical" resizeTargetMinimumSize={{ coarse: 28, fine: 10 }}>
        <ResizablePanel defaultSize="72" id="main" minSize="45">
          <ResizablePanelGroup defaultLayout={horizontalLayout.defaultLayout ?? { editor: 50, explorer: 20, preview: 30 }} id="forge-horizontal-v2" onLayoutChanged={horizontalLayout.onLayoutChanged} orientation="horizontal" resizeTargetMinimumSize={{ coarse: 28, fine: 10 }}>
            <ResizablePanel defaultSize="20" id="explorer" maxSize="32" minSize="14">
              <aside className="h-full min-h-0 border-r border-[#222] bg-[#111]">
                <FileExplorer
                  error={files.error}
                  isLoading={files.isLoading}
                  onCreate={files.createEntry}
                  onDelete={files.deleteEntry}
                  onRename={files.renameEntry}
                  onSelect={(path) => void files.openFile(path)}
                  selectedPath={files.selectedPath}
                  tree={files.tree}
                />
              </aside>
            </ResizablePanel>
            <ResizableHandle withHandle />
            <ResizablePanel defaultSize="50" id="editor" minSize="28">
              <section className="h-full min-h-0 bg-[#0b0b0b]">
                <FilePreview
                  file={files.file}
                  isDirty={files.isDirty}
                  isLoading={files.isFileLoading}
                  isSaving={files.isSaving}
                  onOpenFile={(path) => void files.openFile(path)}
                  onChange={files.updateContent}
                  onSave={() => void files.saveCurrentFile()}
                  openPaths={files.openPaths}
                />
              </section>
            </ResizablePanel>
            <ResizableHandle withHandle />
            <ResizablePanel defaultSize="30" id="preview" maxSize="45" minSize="18">
              <aside className="h-full min-h-0 border-l border-[#222] bg-[#111]">
                <PreviewPanel
                  error={preview.error}
                  isLoading={preview.isLoading}
                  isStarting={preview.isStarting}
                  isStopping={preview.isStopping}
                  onStart={() => void preview.start()}
                  onStop={() => void preview.stop()}
                  preview={preview.preview}
                />
              </aside>
            </ResizablePanel>
          </ResizablePanelGroup>
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel defaultSize="28" id="runtime" maxSize="55" minSize="18">
          <RuntimePanel
            history={terminal.history}
            isRunning={terminal.isRunning}
            liveOutput={terminal.liveOutput}
            previewOutput={preview.preview.output}
            terminal={terminal}
          />
        </ResizablePanel>
      </ResizablePanelGroup>
      <FileCommandPalette onOpenChange={setFileSearchOpen} onOpenFile={(path) => void files.openFile(path)} open={fileSearchOpen} paths={allFilePaths} />
    </main>
  )
}

function flattenFilePaths(nodes: FileTreeNode[]): string[] {
  return nodes.flatMap((node) => node.kind === "file" ? [node.path] : flattenFilePaths(node.children ?? []))
}

function WorkspaceState({ children, label = "" }: { children?: ReactNode; label?: string }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0b0b0b] px-6 text-[#e5e5e5]">
      <div className="w-full max-w-md space-y-4">
        {label ? <p className="text-center font-mono text-sm text-[#8b8b8b]">{label}</p> : children}
      </div>
    </main>
  )
}
