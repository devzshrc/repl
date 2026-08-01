"use client"

import { useCallback, useEffect, useState } from "react"

import {
  deleteProject as deleteProjectRequest,
  listProjects,
  type Project,
} from "@/lib/project-api"

export function useProjects() {
  const [projects, setProjects] = useState<Project[]>([])
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isDeleting, setIsDeleting] = useState(false)

  const refresh = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      const response = await listProjects()
      setProjects(response.projects)
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Could not load projects.")
    } finally {
      setIsLoading(false)
    }
  }, [])

  const remove = useCallback(async (projectId: string) => {
    setIsDeleting(true)
    setError(null)

    try {
      await deleteProjectRequest(projectId)
      setProjects((currentProjects) => currentProjects.filter((project) => project.id !== projectId))
      return true
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Could not delete project.")
      return false
    } finally {
      setIsDeleting(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const response = await listProjects()
        if (cancelled) return
        setProjects(response.projects)
      } catch (caughtError) {
        if (cancelled) return
        setError(caughtError instanceof Error ? caughtError.message : "Could not load projects.")
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    void load()

    return () => {
      cancelled = true
    }
  }, [])

  return {
    deleteProject: remove,
    error,
    isDeleting,
    isLoading,
    projects,
    refresh,
  }
}
