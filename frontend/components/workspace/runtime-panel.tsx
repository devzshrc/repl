"use client"

import { AlertCircle, Bot, FileText, TerminalSquare } from "lucide-react"

import type { TerminalRun } from "@/hooks/use-project-terminal"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { AIChatPanel } from "@/components/workspace/ai-chat-panel"
import { TerminalPanel } from "@/components/workspace/terminal-panel"

type RuntimePanelProps = {
  history: TerminalRun[]
  isRunning: boolean
  liveOutput: { stderr: string; stdout: string }
  previewOutput?: string
  terminal: {
    clear: () => void
    command: string
    error: string | null
    execute: () => Promise<unknown>
    setCommand: (value: string) => void
  }
}

export function RuntimePanel({ history, isRunning, liveOutput, previewOutput, terminal }: RuntimePanelProps) {
  return (
    <Tabs className="flex h-full min-h-0 gap-0 bg-[#0f0f0f]" defaultValue="terminal">
      <TabsList className="h-9 w-full shrink-0 justify-start rounded-none border-b border-[#222] bg-[#111] px-2" variant="line">
        <TabsTrigger className="flex-none text-xs" value="terminal"><TerminalSquare aria-hidden="true" />Terminal</TabsTrigger>
        <TabsTrigger className="flex-none text-xs" value="logs"><FileText aria-hidden="true" />Logs</TabsTrigger>
        <TabsTrigger className="flex-none text-xs" value="errors"><AlertCircle aria-hidden="true" />Errors</TabsTrigger>
        <TabsTrigger className="flex-none text-xs" value="ai"><Bot aria-hidden="true" />AI Chat</TabsTrigger>
      </TabsList>
      <TabsContent className="min-h-0 overflow-auto" value="terminal">
        <TerminalPanel
          command={terminal.command}
          error={terminal.error}
          history={history}
          isRunning={isRunning}
          liveOutput={liveOutput}
          onChange={terminal.setCommand}
          onClear={terminal.clear}
          onRun={() => void terminal.execute()}
        />
      </TabsContent>
      <TabsContent className="min-h-0" value="logs"><RuntimeLogs history={history} previewOutput={previewOutput} /></TabsContent>
      <TabsContent className="min-h-0" value="errors"><RuntimeErrors history={history} /></TabsContent>
      <TabsContent className="min-h-0" value="ai"><AIChatPanel /></TabsContent>
    </Tabs>
  )
}

function RuntimeLogs({ history, previewOutput }: { history: TerminalRun[]; previewOutput?: string }) {
  return (
    <ScrollArea className="h-full p-3">
      <pre className="whitespace-pre-wrap font-mono text-xs leading-5 text-[#a8a8a8]">
        {[previewOutput ? `PREVIEW\n${previewOutput}` : "", ...history.map((run) => `$ ${run.input}\n${run.stdout}${run.stderr}`)].filter(Boolean).join("\n\n") || "No logs yet."}
      </pre>
    </ScrollArea>
  )
}

function RuntimeErrors({ history }: { history: TerminalRun[] }) {
  const errors = history.filter((run) => run.timedOut || run.exitCode !== 0)
  return (
    <ScrollArea className="h-full p-3">
      {!errors.length ? <p className="font-mono text-xs text-emerald-300">No runtime errors.</p> : errors.map((run) => (
        <div className="mb-3 rounded border border-red-500/20 bg-red-500/5 p-2 font-mono text-xs text-red-200" key={run.id}>
          <p>$ {run.input}</p><pre className="mt-1 whitespace-pre-wrap text-red-300">{run.stderr || `Exit code ${run.exitCode}`}</pre>
        </div>
      ))}
    </ScrollArea>
  )
}
