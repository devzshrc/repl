"use client"

import { useCallback, useState } from "react"

import { streamCommand } from "@/lib/terminal-api"
import type { CommandResult } from "@/lib/terminal-api"

export type TerminalRun = CommandResult & {
  id: string
  input: string
}

function tokenize(input: string) {
  return input.match(/"[^"\\]*(?:\\.[^"\\]*)*"|'[^'\\]*(?:\\.[^'\\]*)*'|\S+/g)?.map((token) => {
    if ((token.startsWith('"') && token.endsWith('"')) || (token.startsWith("'") && token.endsWith("'"))) {
      return token.slice(1, -1)
    }
    return token
  }) ?? []
}

export function useProjectTerminal(projectId: string) {
  const [command, setCommand] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [history, setHistory] = useState<TerminalRun[]>([])
  const [liveOutput, setLiveOutput] = useState({ stderr: "", stdout: "" })
  const [isRunning, setIsRunning] = useState(false)

  const execute = useCallback(async (input = command) => {
    const tokens = tokenize(input.trim())
    if (!tokens.length || isRunning) return null

    setIsRunning(true)
    setError(null)
    setLiveOutput({ stderr: "", stdout: "" })
    try {
      const [executable, ...args] = tokens
      const result = await streamCommand(projectId, { args, command: executable }, ({ chunk, stream }) => {
        setLiveOutput((current) => ({ ...current, [stream]: current[stream] + chunk }))
      })
      setHistory((current) => [...current, { ...result, id: crypto.randomUUID(), input: input.trim() }])
      setCommand("")
      setLiveOutput({ stderr: "", stdout: "" })
      return result
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Command failed.")
      return null
    } finally {
      setIsRunning(false)
    }
  }, [command, isRunning, projectId])

  const clear = useCallback(() => {
    setHistory([])
    setError(null)
  }, [])

  return { clear, command, error, execute, history, isRunning, liveOutput, setCommand }
}
