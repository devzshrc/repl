"use client"

import { useCallback, useEffect, useState } from "react"

import { getPreview, startPreview, stopPreview } from "@/lib/preview-api"
import type { PreviewState } from "@/lib/preview-api"

export function useProjectPreview(projectId: string) {
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isStarting, setIsStarting] = useState(false)
  const [isStopping, setIsStopping] = useState(false)
  const [preview, setPreview] = useState<PreviewState>({ projectId, status: "stopped" })

  const refresh = useCallback(async () => {
    const nextPreview = await getPreview(projectId)
    setPreview(nextPreview)
    return nextPreview
  }, [projectId])

  const start = useCallback(async () => {
    setIsStarting(true)
    setError(null)
    try {
      setPreview(await startPreview(projectId))
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Preview failed to start.")
    } finally {
      setIsStarting(false)
    }
  }, [projectId])

  const stop = useCallback(async () => {
    setIsStopping(true)
    setError(null)
    try {
      setPreview(await stopPreview(projectId))
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Preview failed to stop.")
    } finally {
      setIsStopping(false)
    }
  }, [projectId])

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const nextPreview = await getPreview(projectId)
        if (!cancelled) setPreview(nextPreview)
      } catch (caughtError) {
        if (!cancelled) setError(caughtError instanceof Error ? caughtError.message : "Preview status unavailable.")
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    void load()
    return () => { cancelled = true }
  }, [projectId])

  return { error, isLoading, isStarting, isStopping, preview, refresh, start, stop }
}
