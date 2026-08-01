"use client"

import { useCallback, useState } from "react"

import {
  createProject as createProjectRequest,
  type CreateProjectInput,
  type Project,
} from "@/lib/project-api"

export function useCreateProject() {
  const [project, setProject] = useState<Project | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isCreating, setIsCreating] = useState(false)

  const create = useCallback(async (input: CreateProjectInput) => {
    setIsCreating(true)
    setError(null)
    setProject(null)

    try {
      const response = await createProjectRequest(input)
      const nextProjectId = response.project?.id ?? response.data ?? response.projectId

      if (!nextProjectId) {
        throw new Error("API returned no project ID.")
      }

      setProject(response.project ?? null)
      return nextProjectId
    } catch (caughtError) {
      const message = caughtError instanceof Error ? caughtError.message : "Could not create project."
      setError(message)
      return null
    } finally {
      setIsCreating(false)
    }
  }, [])

  return {
    createProject: create,
    error,
    isCreating,
    project,
  }
}
