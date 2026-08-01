import { apiRequest } from "@/lib/api-client"

export type FileTreeNode = {
  kind: "file" | "directory"
  name: string
  path: string
  size?: number
  children?: FileTreeNode[]
}

export type FileTreeResponse = {
  projectId: string
  tree: FileTreeNode[]
}

export type FileContent = {
  content: string
  path: string
  size: number
  version: string
}

export async function getFileTree(projectId: string) {
  return apiRequest<FileTreeResponse>(`/api/v1/projects/${projectId}/tree`)
}

export async function getFileContent(projectId: string, path: string) {
  const query = new URLSearchParams({ path })
  return apiRequest<FileContent>(`/api/v1/projects/${projectId}/files?${query}`)
}

export async function saveFile(
  projectId: string,
  input: { content: string; path: string; version?: string },
) {
  return apiRequest<FileContent>(`/api/v1/projects/${projectId}/files`, {
    body: JSON.stringify(input),
    method: "PUT",
  })
}

export async function createFileEntry(
  projectId: string,
  input: { content?: string; kind: "file" | "directory"; path: string },
) {
  return apiRequest<{ kind: FileTreeNode["kind"]; path: string }>(`/api/v1/projects/${projectId}/files`, {
    body: JSON.stringify(input),
    method: "POST",
  })
}

export async function renameFileEntry(projectId: string, path: string, newPath: string) {
  return apiRequest<{ from: string; to: string }>(`/api/v1/projects/${projectId}/files/rename`, {
    body: JSON.stringify({ newPath, path }),
    method: "PATCH",
  })
}

export async function deleteFileEntry(projectId: string, path: string) {
  return apiRequest<{ path: string }>(`/api/v1/projects/${projectId}/files`, {
    body: JSON.stringify({ path }),
    method: "DELETE",
  })
}
