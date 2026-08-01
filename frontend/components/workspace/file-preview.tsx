"use client"

import { Save } from "lucide-react"

import type { FileContent } from "@/lib/file-api"
import { languageForPath } from "@/lib/code-language"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Spinner } from "@/components/ui/spinner"
import { MonacoEditor } from "@/components/workspace/monaco-editor"

type FilePreviewProps = {
  file: FileContent | null
  isDirty: boolean
  isLoading: boolean
  isSaving: boolean
  onOpenFile: (path: string) => void
  onChange: (content: string) => void
  onSave: () => void
  openPaths: string[]
}

export function FilePreview({ file, isDirty, isLoading, isSaving, onChange, onOpenFile, onSave, openPaths }: FilePreviewProps) {
  if (isLoading) {
    return (
      <Empty className="min-h-[34rem] border-0">
        <Spinner />
        <EmptyTitle>Opening file...</EmptyTitle>
      </Empty>
    )
  }

  if (!file) {
    return (
      <Empty className="min-h-[34rem] border-0">
        <EmptyHeader>
          <EmptyMedia variant="icon"><Save aria-hidden="true" /></EmptyMedia>
          <EmptyTitle>Select a file</EmptyTitle>
          <EmptyDescription>Choose a file from the explorer to inspect and edit it.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  const language = languageForPath(file.path)

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-8 shrink-0 items-end overflow-x-auto border-b border-[#222] bg-[#0f0f0f] px-1">
        {openPaths.map((path) => (
          <Button className="h-7 max-w-44 rounded-none border-r border-[#222] px-2 text-[10px] font-normal text-[#999] data-[active=true]:bg-[#0b0b0b] data-[active=true]:text-[#e5e5e5]" data-active={path === file.path} key={path} onClick={() => onOpenFile(path)} size="sm" variant="ghost">
            <span className="truncate">{path.split("/").pop()}</span>
          </Button>
        ))}
      </div>
      <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[#222] px-4 py-2.5">
        <div className="min-w-0 space-y-1">
          <p className="truncate font-mono text-xs font-medium text-[#d4d4d4]">{file.path}</p>
          <p className="flex items-center gap-2 text-[10px] text-[#777]">{formatBytes(file.size)} · {language.monaco} · SHA-256 {isDirty ? <Badge className="text-[9px]" variant="outline">Unsaved</Badge> : null}</p>
        </div>
        <Button disabled={isSaving || !isDirty} onClick={onSave} size="sm">
          {isSaving ? <Spinner /> : <Save aria-hidden="true" />}
          {isDirty ? "Save" : "Saved"}
        </Button>
      </div>
      <div className="min-h-0 flex-1 p-2">
        <MonacoEditor
          content={file.content}
          language={language}
          onChange={onChange}
          onSave={onSave}
          path={file.path}
        />
      </div>
      <div className="flex shrink-0 items-center justify-between border-t border-[#222] px-4 py-1.5 text-[10px] text-[#777]">
        <Badge className="border-[#292929] bg-transparent text-[9px] text-[#777]" variant="outline">Monaco</Badge>
        <span>{file.content.split("\n").length} lines</span>
      </div>
    </div>
  )
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  return `${(bytes / 1024).toFixed(1)} KB`
}
