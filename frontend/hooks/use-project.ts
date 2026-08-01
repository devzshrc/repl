"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import { getProject, type Project } from "@/lib/project-api"

export function useProject(projectId: string) {
  const [project, setProject] = useState<Project | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const refresh = useCallback(async () => {
    setIsLoading(true)

    try {
      const response = await getProject(projectId)
      setProject(response.project)
      setError(null)
      return response.project
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Could not load project.")
      return null
    } finally {
      setIsLoading(false)
    }
  }, [projectId])

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const response = await getProject(projectId)
        if (cancelled) return

        setProject(response.project)
        setError(null)
        setIsLoading(false)

        if (response.project.status === "creating") {
          timerRef.current = setTimeout(() => void load(), 1500)
        }
      } catch (caughtError) {
        if (cancelled) return

        setError(caughtError instanceof Error ? caughtError.message : "Could not load project.")
        setIsLoading(false)
      }
    }

    void load()

    return () => {
      cancelled = true
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [projectId])

  return { error, isLoading, project, refresh }
}
