"use client"

import { useCallback, useEffect, useState } from "react"

import {
  createFileEntry,
  deleteFileEntry,
  getFileContent,
  getFileTree,
  renameFileEntry,
  saveFile,
} from "@/lib/file-api"
import type { FileContent, FileTreeNode } from "@/lib/file-api"

function firstFile(nodes: FileTreeNode[]): string | null {
  for (const node of nodes) {
    if (node.kind === "file") return node.path
    const nestedFile = firstFile(node.children ?? [])
    if (nestedFile) return nestedFile
  }

  return null
}

export function useProjectFiles(projectId: string) {
  const [tree, setTree] = useState<FileTreeNode[]>([])
  const [selectedPath, setSelectedPath] = useState<string | null>(null)
  const [openPaths, setOpenPaths] = useState<string[]>([])
  const [file, setFile] = useState<FileContent | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isFileLoading, setIsFileLoading] = useState(false)
  const [isDirty, setIsDirty] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const refreshTree = useCallback(async () => {
    const response = await getFileTree(projectId)
    setTree(response.tree)
    return response.tree
  }, [projectId])

  const openFile = useCallback(async (path: string) => {
    setIsFileLoading(true)
    setError(null)

    try {
      const response = await getFileContent(projectId, path)
      setSelectedPath(path)
      setOpenPaths((current) => current.includes(path) ? current : [...current, path])
      setFile(response)
      setIsDirty(false)
      return response
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Could not open file.")
      return null
    } finally {
      setIsFileLoading(false)
    }
  }, [projectId])

  const updateContent = useCallback((content: string) => {
    setIsDirty(true)
    setFile((currentFile) => currentFile ? { ...currentFile, content } : currentFile)
  }, [])

  const saveCurrentFile = useCallback(async () => {
    if (!file || !selectedPath) return false

    setIsSaving(true)
    setError(null)

    try {
      const response = await saveFile(projectId, {
        content: file.content,
        path: selectedPath,
        version: file.version,
      })
      setFile(response)
      setIsDirty(false)
      return true
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Could not save file.")
      return false
    } finally {
      setIsSaving(false)
    }
  }, [file, projectId, selectedPath])

  const createEntry = useCallback(async (path: string, kind: "file" | "directory", content = "") => {
    try {
      await createFileEntry(projectId, { content, kind, path })
      await refreshTree()
      if (kind === "file") await openFile(path)
      return true
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Could not create entry.")
      return false
    }
  }, [openFile, projectId, refreshTree])

  const renameEntry = useCallback(async (path: string, newPath: string) => {
    try {
      await renameFileEntry(projectId, path, newPath)
      if (selectedPath === path) {
        setSelectedPath(newPath)
        await openFile(newPath)
      }
      setOpenPaths((current) => current.map((item) => item === path ? newPath : item))
      await refreshTree()
      return true
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Could not rename entry.")
      return false
    }
  }, [openFile, projectId, refreshTree, selectedPath])

  const deleteEntry = useCallback(async (path: string) => {
    try {
      await deleteFileEntry(projectId, path)
      if (selectedPath === path) {
        setSelectedPath(null)
        setFile(null)
        setIsDirty(false)
      }
      setOpenPaths((current) => current.filter((item) => item !== path))
      await refreshTree()
      return true
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Could not delete entry.")
      return false
    }
  }, [projectId, refreshTree, selectedPath])

  useEffect(() => {
    if (!isDirty || !file) return
    const saveTimer = window.setTimeout(() => void saveCurrentFile(), 1_200)
    return () => window.clearTimeout(saveTimer)
  }, [file, isDirty, saveCurrentFile])

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const nextTree = await refreshTree()
        if (cancelled) return

        setError(null)
        setIsLoading(false)
        const path = firstFile(nextTree)
        if (path) await openFile(path)
      } catch (caughtError) {
        if (cancelled) return
        setError(caughtError instanceof Error ? caughtError.message : "Could not load project files.")
        setIsLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [openFile, refreshTree])

  return {
    createEntry,
    deleteEntry,
    error,
    file,
    isFileLoading,
    isDirty,
    isLoading,
    isSaving,
    openFile,
    openPaths,
    refreshTree,
    renameEntry,
    saveCurrentFile,
    selectedPath,
    tree,
    updateContent,
  }
}
