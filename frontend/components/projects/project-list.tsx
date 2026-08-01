"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowUpRight, FolderKanban, Trash2 } from "lucide-react"

import { useProjects } from "@/hooks/use-projects"
import type { Project, ProjectStatus } from "@/lib/project-api"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

export function ProjectList() {
  const { deleteProject, error, isDeleting, isLoading, projects } = useProjects()

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between gap-4">
        <div>
          <CardTitle>Your projects</CardTitle>
          <CardDescription>Open workspace or remove unused projects.</CardDescription>
        </div>
        <Badge variant="outline">{projects.length} total</Badge>
      </CardHeader>
      <CardContent>
        {error ? (
          <Alert className="mb-4" variant="destructive">
            <AlertTitle>Project list unavailable</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}

        {isLoading ? <ProjectListSkeleton /> : null}
        {!isLoading && projects.length === 0 ? <ProjectListEmpty /> : null}
        {!isLoading && projects.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Project</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="w-24 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {projects.map((project) => (
                <ProjectRow
                  isDeleting={isDeleting}
                  key={project.id}
                  onDelete={deleteProject}
                  project={project}
                />
              ))}
            </TableBody>
          </Table>
        ) : null}
      </CardContent>
    </Card>
  )
}

function ProjectRow({
  isDeleting,
  onDelete,
  project,
}: {
  isDeleting: boolean
  onDelete: (projectId: string) => Promise<boolean>
  project: Project
}) {
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  async function handleDelete() {
    const deleted = await onDelete(project.id)
    if (deleted) setIsDialogOpen(false)
  }

  return (
    <TableRow>
      <TableCell>
        <div className="flex items-center gap-3">
          <div className="flex size-8 items-center justify-center rounded-lg bg-muted">
            <FolderKanban className="size-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="truncate font-medium">{project.name}</p>
            <p className="truncate font-mono text-xs text-muted-foreground">{project.id}</p>
          </div>
        </div>
      </TableCell>
      <TableCell><ProjectStatusBadge status={project.status} /></TableCell>
      <TableCell className="text-muted-foreground">{formatDate(project.createdAt)}</TableCell>
      <TableCell>
        <div className="flex justify-end gap-1">
          <Button
            aria-label={`Open ${project.name}`}
            render={<Link href={`/projects/${project.id}`} />}
            size="icon-sm"
            variant="ghost"
          >
            <ArrowUpRight aria-hidden="true" />
          </Button>
          <AlertDialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <AlertDialogTrigger
              render={<Button aria-label={`Delete ${project.name}`} size="icon-sm" variant="ghost" />}
            >
              <Trash2 aria-hidden="true" />
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogMedia><Trash2 aria-hidden="true" /></AlertDialogMedia>
                <AlertDialogTitle>Delete {project.name}?</AlertDialogTitle>
                <AlertDialogDescription>
                  This removes project files and metadata. Action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction disabled={isDeleting} onClick={() => void handleDelete()} variant="destructive">
                  {isDeleting ? "Deleting..." : "Delete project"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </TableCell>
    </TableRow>
  )
}

function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  const labels: Record<ProjectStatus, string> = {
    creating: "Creating",
    failed: "Failed",
    ready: "Ready",
  }

  return <Badge variant={status === "failed" ? "destructive" : status === "ready" ? "secondary" : "outline"}>{labels[status]}</Badge>
}

function ProjectListEmpty() {
  return (
    <Empty className="min-h-56 border">
      <EmptyHeader>
        <EmptyMedia variant="icon"><FolderKanban aria-hidden="true" /></EmptyMedia>
        <EmptyTitle>No projects yet</EmptyTitle>
        <EmptyDescription>Create your first project workspace above.</EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}

function ProjectListSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 3 }, (_, index) => <Skeleton className="h-12 w-full" key={index} />)}
    </div>
  )
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(value))
}
