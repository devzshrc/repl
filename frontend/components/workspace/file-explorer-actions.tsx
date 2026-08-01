"use client"

import { useState, type FormEvent } from "react"
import { FilePlus2, FolderPlus, Pencil, Trash2 } from "lucide-react"

import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogMedia, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Spinner } from "@/components/ui/spinner"

type FileExplorerActionsProps = {
  onCreate: (path: string, kind: "file" | "directory") => Promise<boolean>
  onDelete: (path: string) => Promise<boolean>
  onRename: (path: string, newPath: string) => Promise<boolean>
  selectedPath: string | null
}

export function FileExplorerActions({ onCreate, onDelete, onRename, selectedPath }: FileExplorerActionsProps) {
  const [createKind, setCreateKind] = useState<"file" | "directory" | null>(null)
  const [createPath, setCreatePath] = useState("")
  const [renameOpen, setRenameOpen] = useState(false)
  const [renamePath, setRenamePath] = useState("")
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  function openCreate(kind: "file" | "directory") {
    setCreateKind(kind)
    setCreatePath("")
  }

  function openRename() {
    if (!selectedPath) return
    setRenamePath(selectedPath)
    setRenameOpen(true)
  }

  async function submitCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!createKind || !createPath.trim()) return
    setIsSubmitting(true)
    if (await onCreate(createPath.trim(), createKind)) setCreateKind(null)
    setIsSubmitting(false)
  }

  async function submitRename(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selectedPath || !renamePath.trim()) return
    setIsSubmitting(true)
    if (await onRename(selectedPath, renamePath.trim())) setRenameOpen(false)
    setIsSubmitting(false)
  }

  async function submitDelete() {
    if (!selectedPath) return
    setIsSubmitting(true)
    if (await onDelete(selectedPath)) setDeleteOpen(false)
    setIsSubmitting(false)
  }

  return (
    <>
      <div className="flex flex-wrap gap-1 border-b p-2">
        <Button onClick={() => openCreate("file")} size="sm" variant="outline"><FilePlus2 aria-hidden="true" />File</Button>
        <Button onClick={() => openCreate("directory")} size="sm" variant="outline"><FolderPlus aria-hidden="true" />Folder</Button>
        {selectedPath ? <Button aria-label="Rename selected file" onClick={openRename} size="icon-sm" variant="ghost"><Pencil aria-hidden="true" /></Button> : null}
        {selectedPath ? <Button aria-label="Delete selected file" onClick={() => setDeleteOpen(true)} size="icon-sm" variant="ghost"><Trash2 aria-hidden="true" /></Button> : null}
      </div>

      <Dialog open={createKind !== null} onOpenChange={(open) => !open && setCreateKind(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New {createKind === "directory" ? "folder" : "file"}</DialogTitle>
            <DialogDescription>Use workspace-relative path, for example `src/components/Button.tsx`.</DialogDescription>
          </DialogHeader>
          <form className="space-y-4" onSubmit={submitCreate}>
            <div className="space-y-2"><Label htmlFor="new-entry-path">Path</Label><Input autoFocus id="new-entry-path" onChange={(event) => setCreatePath(event.target.value)} placeholder={createKind === "directory" ? "src/components" : "src/App.tsx"} value={createPath} /></div>
            <DialogFooter><Button disabled={isSubmitting || !createPath.trim()} type="submit">{isSubmitting ? <Spinner /> : null}Create</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={renameOpen} onOpenChange={setRenameOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Rename file</DialogTitle><DialogDescription>Enter new workspace-relative path.</DialogDescription></DialogHeader>
          <form className="space-y-4" onSubmit={submitRename}>
            <div className="space-y-2"><Label htmlFor="rename-entry-path">New path</Label><Input autoFocus id="rename-entry-path" onChange={(event) => setRenamePath(event.target.value)} value={renamePath} /></div>
            <DialogFooter><Button disabled={isSubmitting || !renamePath.trim()} type="submit">{isSubmitting ? <Spinner /> : null}Rename</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogMedia><Trash2 aria-hidden="true" /></AlertDialogMedia><AlertDialogTitle>Delete {selectedPath}?</AlertDialogTitle><AlertDialogDescription>This permanently removes selected workspace file.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction disabled={isSubmitting} onClick={() => void submitDelete()} variant="destructive">{isSubmitting ? <Spinner /> : null}Delete</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
