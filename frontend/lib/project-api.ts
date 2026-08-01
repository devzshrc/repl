import { apiRequest } from "@/lib/api-client"

export type ProjectStatus = "creating" | "ready" | "failed"

export type Project = {
  id: string
  name: string
  template: string
  status: ProjectStatus
  rootPath: string
  errorMessage?: string | null
  createdAt: string
  updatedAt: string
}

export type CreateProjectInput = {
  name: string
  template: "react"
}

export type CreateProjectResponse = {
  data?: string
  projectId?: string
  message?: string
  project?: Project
}

export type ProjectListResponse = {
  projects: Project[]
}

export type ProjectResponse = {
  project: Project
}

export async function createProject(input: CreateProjectInput): Promise<CreateProjectResponse> {
  return apiRequest<CreateProjectResponse>("/api/v1/projects", {
    method: "POST",
    body: JSON.stringify(input),
  })
}

export async function listProjects(): Promise<ProjectListResponse> {
  return apiRequest<ProjectListResponse>("/api/v1/projects")
}

export async function getProject(projectId: string): Promise<ProjectResponse> {
  return apiRequest<ProjectResponse>(`/api/v1/projects/${projectId}`)
}

export async function deleteProject(projectId: string) {
  return apiRequest<{ project: Project; message: string }>(`/api/v1/projects/${projectId}`, {
    method: "DELETE",
  })
}
