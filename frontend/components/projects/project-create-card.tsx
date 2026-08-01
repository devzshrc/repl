"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { FolderPlus, Sparkles } from "lucide-react"

import { useCreateProject } from "@/hooks/use-create-project"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"

export function ProjectCreateCard() {
  const router = useRouter()
  const { createProject, error, isCreating } = useCreateProject()
  const [name, setName] = useState("my-project")
  const [template, setTemplate] = useState<"react">("react")

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const projectId = await createProject({ name: name.trim(), template })

    if (projectId) router.push(`/projects/${projectId}`)
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
          <FolderPlus className="size-5" aria-hidden="true" />
        </div>
        <CardTitle>New project</CardTitle>
        <CardDescription>Provision a workspace from a supported template.</CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-5" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="project-name">Project name</Label>
            <Input
              id="project-name"
              maxLength={50}
              onChange={(event) => setName(event.target.value)}
              pattern="[a-zA-Z0-9][a-zA-Z0-9_-]{0,49}"
              placeholder="my-project"
              required
              value={name}
            />
            <p className="text-xs text-muted-foreground">Letters, numbers, hyphens, and underscores only.</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="project-template">Template</Label>
            <Select value={template} onValueChange={(value) => value && setTemplate(value as "react")}>
              <SelectTrigger id="project-template" className="w-full">
                <SelectValue placeholder="Choose template" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="react">React + Vite</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {error ? (
            <Alert variant="destructive">
              <Sparkles aria-hidden="true" />
              <AlertTitle>Could not create project</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}

          <Button className="w-full" disabled={isCreating} size="lg" type="submit">
            {isCreating ? <Spinner aria-hidden="true" /> : <FolderPlus aria-hidden="true" />}
            {isCreating ? "Provisioning..." : "Create project"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
