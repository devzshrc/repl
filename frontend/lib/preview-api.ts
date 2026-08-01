import { apiRequest } from "@/lib/api-client"

export type PreviewState = {
  output?: string
  port?: number
  projectId: string
  startedAt?: string
  status: "running" | "starting" | "stopped"
  url?: string
}

export async function getPreview(projectId: string) {
  return apiRequest<PreviewState>(`/api/v1/projects/${projectId}/preview`)
}

export async function startPreview(projectId: string) {
  return apiRequest<PreviewState>(`/api/v1/projects/${projectId}/preview/start`, {
    method: "POST",
  })
}

export async function stopPreview(projectId: string) {
  return apiRequest<PreviewState>(`/api/v1/projects/${projectId}/preview/stop`, {
    method: "POST",
  })
}
