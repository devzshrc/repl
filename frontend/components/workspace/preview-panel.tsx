"use client"

import { ExternalLink, Globe, Monitor, RefreshCw, Smartphone, Square, Tablet } from "lucide-react"
import { useState } from "react"

import type { PreviewState } from "@/lib/preview-api"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Spinner } from "@/components/ui/spinner"

type PreviewPanelProps = {
  error: string | null
  isLoading: boolean
  isStarting: boolean
  isStopping: boolean
  onStart: () => void
  onStop: () => void
  preview: PreviewState
}

export function PreviewPanel({ error, isLoading, isStarting, isStopping, onStart, onStop, preview }: PreviewPanelProps) {
  const running = preview.status === "running" && preview.url
  const [device, setDevice] = useState<"desktop" | "mobile" | "tablet">("desktop")
  const [refreshKey, setRefreshKey] = useState(0)

  return (
    <div className="flex h-full min-h-0 flex-col bg-[#111]">
      <div className="flex items-center justify-between gap-4 border-b border-[#222] px-3 py-2">
        <div>
          <p className="flex items-center gap-2 text-xs font-medium"><Globe aria-hidden="true" /> Preview</p>
          <p className="text-[11px] text-[#777]">Browser preview</p>
        </div>
        <Badge variant={running ? "secondary" : "outline"}>{preview.status}</Badge>
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-auto p-3">
        {error ? <Alert variant="destructive"><AlertTitle>Preview error</AlertTitle><AlertDescription>{error}</AlertDescription></Alert> : null}
        {isLoading ? (
          <div className="flex h-64 items-center justify-center"><Spinner /></div>
        ) : running ? (
          <div className="flex min-h-0 flex-1 flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-muted/30 p-2">
              <code className="truncate text-xs">{preview.url}</code>
              <div className="flex gap-1">
                <Button aria-label="Refresh preview" onClick={() => setRefreshKey((current) => current + 1)} size="icon-sm" variant="ghost">
                  <RefreshCw aria-hidden="true" />
                </Button>
                <Button render={<a href={preview.url} rel="noreferrer" target="_blank" />} size="icon-sm" variant="ghost">
                  <ExternalLink aria-hidden="true" />
                </Button>
                <Button disabled={isStopping} onClick={onStop} size="sm" variant="destructive">
                  {isStopping ? <Spinner /> : <Square aria-hidden="true" />}
                  Stop
                </Button>
              </div>
            </div>
            <div className="flex items-center justify-center gap-1 border-b border-[#222] pb-2">
              <Button aria-label="Desktop preview" onClick={() => setDevice("desktop")} size="icon-sm" variant={device === "desktop" ? "secondary" : "ghost"}><Monitor aria-hidden="true" /></Button>
              <Button aria-label="Tablet preview" onClick={() => setDevice("tablet")} size="icon-sm" variant={device === "tablet" ? "secondary" : "ghost"}><Tablet aria-hidden="true" /></Button>
              <Button aria-label="Mobile preview" onClick={() => setDevice("mobile")} size="icon-sm" variant={device === "mobile" ? "secondary" : "ghost"}><Smartphone aria-hidden="true" /></Button>
            </div>
            <div className="flex min-h-0 flex-1 justify-center overflow-auto bg-[#0b0b0b] p-2">
              <iframe className={`h-full min-h-0 rounded border border-[#2a2a2a] bg-white ${device === "tablet" ? "w-full max-w-[768px]" : device === "mobile" ? "w-full max-w-[390px]" : "w-full"}`} key={refreshKey} src={preview.url} title="Project live preview" />
            </div>
          </div>
        ) : (
          <Empty className="min-h-0 flex-1 border-[#222]">
            <EmptyHeader>
              <EmptyMedia variant="icon"><Globe aria-hidden="true" /></EmptyMedia>
              <EmptyTitle>No live preview</EmptyTitle>
              <EmptyDescription>Start dev server to load project preview.</EmptyDescription>
            </EmptyHeader>
            <Button disabled={isStarting} onClick={onStart}>
              {isStarting ? <Spinner /> : <Globe aria-hidden="true" />}
              Start preview
            </Button>
          </Empty>
        )}
        {preview.output ? (
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Preview logs</p>
            <pre className="max-h-24 overflow-auto rounded-lg bg-slate-950 p-3 font-mono text-[11px] leading-5 text-slate-200">{preview.output}</pre>
          </div>
        ) : null}
      </div>
    </div>
  )
}
