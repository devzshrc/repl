import { API_BASE_URL, ApiError, apiRequest } from "@/lib/api-client"

export type CommandResult = {
  args: string[]
  command: string
  durationMs: number
  exitCode: number | null
  outputTruncated: boolean
  signal: string | null
  stderr: string
  stdout: string
  timedOut: boolean
}

export async function runCommand(
  projectId: string,
  input: { args: string[]; command: string; timeoutMs?: number },
) {
  return apiRequest<CommandResult>(`/api/v1/projects/${projectId}/commands`, {
    body: JSON.stringify(input),
    method: "POST",
  })
}

export type CommandOutput = {
  chunk: string
  stream: "stderr" | "stdout"
}

export async function streamCommand(
  projectId: string,
  input: { args: string[]; command: string; timeoutMs?: number },
  onOutput: (output: CommandOutput) => void,
) {
  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}/api/v1/projects/${projectId}/commands/stream`, {
      body: JSON.stringify(input),
      cache: "no-store",
      headers: { Accept: "text/event-stream", "Content-Type": "application/json" },
      method: "POST",
    })
  } catch {
    throw new ApiError("Backend unavailable. Check that API server is running.", 0)
  }

  if (!response.ok || !response.body) {
    const payload = (await response.json().catch(() => null)) as { error?: { message?: string }; message?: string } | null
    throw new ApiError(payload?.message ?? payload?.error?.message ?? "Streaming command failed.", response.status)
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ""
  let result: CommandResult | null = null

  while (true) {
    const chunk = await reader.read()
    buffer += decoder.decode(chunk.value ?? new Uint8Array(), { stream: !chunk.done })
    const events = buffer.split("\n\n")
    buffer = events.pop() ?? ""

    for (const event of events) {
      const parsed = parseEvent(event)
      if (!parsed) continue
      if (parsed.name === "output") onOutput(parsed.data as CommandOutput)
      if (parsed.name === "complete") result = parsed.data as CommandResult
      if (parsed.name === "error") {
        const error = parsed.data as { message?: string }
        throw new ApiError(error.message ?? "Streaming command failed.", response.status)
      }
    }

    if (chunk.done) break
  }

  if (!result) throw new ApiError("Command stream ended without result.", response.status)
  return result
}

function parseEvent(event: string) {
  const name = event.match(/^event: (.+)$/m)?.[1]
  const data = event.match(/^data: (.+)$/m)?.[1]
  if (!name || !data) return null
  return { data: JSON.parse(data) as unknown, name }
}
