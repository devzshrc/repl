"use client"

import { FormEvent } from "react"
import { CircleX, Play, TerminalSquare, Trash2 } from "lucide-react"

import type { TerminalRun } from "@/hooks/use-project-terminal"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Spinner } from "@/components/ui/spinner"

type TerminalPanelProps = {
  command: string
  error: string | null
  history: TerminalRun[]
  isRunning: boolean
  liveOutput: { stderr: string; stdout: string }
  onChange: (command: string) => void
  onClear: () => void
  onRun: () => void
}

export function TerminalPanel({ command, error, history, isRunning, liveOutput, onChange, onClear, onRun }: TerminalPanelProps) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onRun()
  }

  return (
    <div className="flex h-full min-h-0 flex-col bg-[#0f0f0f]">
      <div className="flex items-center justify-between gap-4 border-b border-[#222] px-3 py-2">
        <div>
          <p className="flex items-center gap-2 text-xs font-medium"><TerminalSquare aria-hidden="true" /> Terminal</p>
          <p className="text-[11px] text-[#777]">Allowlisted Bun commands · no shell operators</p>
        </div>
        <Button aria-label="Clear terminal" onClick={onClear} size="icon-sm" variant="ghost">
          <Trash2 aria-hidden="true" />
        </Button>
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-3 p-3">
        {error ? <Alert variant="destructive"><CircleX aria-hidden="true" /><AlertTitle>Command error</AlertTitle><AlertDescription>{error}</AlertDescription></Alert> : null}
        <ScrollArea className="min-h-0 flex-1 rounded border border-[#222] bg-[#080808] p-3 text-slate-100">
          <div aria-live="polite" className="space-y-4 font-mono text-xs">
            {!history.length ? <p className="text-slate-500">Try `pwd` or `bun --version`.</p> : null}
            {history.map((run) => <TerminalOutput key={run.id} run={run} />)}
            {isRunning ? <LiveTerminalOutput input={command} output={liveOutput} /> : null}
          </div>
        </ScrollArea>
        <form className="flex gap-2" onSubmit={submit}>
          <Input
            aria-label="Terminal command"
            className="font-mono"
            disabled={isRunning}
            onChange={(event) => onChange(event.target.value)}
            placeholder="bun --version"
            value={command}
          />
          <Button disabled={isRunning || !command.trim()} type="submit">
            {isRunning ? <Spinner /> : <Play aria-hidden="true" />}
            Run
          </Button>
        </form>
      </div>
    </div>
  )
}

function LiveTerminalOutput({ input, output }: { input: string; output: { stderr: string; stdout: string } }) {
  const text = [output.stdout, output.stderr].filter(Boolean).join("\n")
  return (
    <div className="space-y-1">
      <div className="text-slate-400">$ {input}</div>
      {text ? <pre className="whitespace-pre-wrap text-slate-200">{text}</pre> : <p className="text-slate-500">Running...</p>}
    </div>
  )
}

function TerminalOutput({ run }: { run: TerminalRun }) {
  const output = [run.stdout, run.stderr].filter(Boolean).join("\n")
  const failed = run.timedOut || run.exitCode !== 0

  return (
    <div className="space-y-1">
      <div className="flex flex-wrap items-center gap-2 text-slate-400">
        <span>$ {run.input}</span>
        <Badge className="font-mono text-[10px]" variant={failed ? "destructive" : "secondary"}>
          {run.timedOut ? "timeout" : `exit ${run.exitCode ?? "?"}`}
        </Badge>
        <span>{run.durationMs}ms</span>
      </div>
      {output ? <pre className="whitespace-pre-wrap text-slate-200">{output}</pre> : <p className="text-slate-500">(no output)</p>}
      {run.outputTruncated ? <p className="text-amber-300">Output truncated.</p> : null}
    </div>
  )
}
