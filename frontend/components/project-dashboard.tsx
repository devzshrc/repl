import { Layers3, Sparkles } from "lucide-react"

import { API_BASE_URL } from "@/lib/api-client"
import { Badge } from "@/components/ui/badge"
import { ProjectCreateCard } from "@/components/projects/project-create-card"
import { ProjectList } from "@/components/projects/project-list"

export function ProjectDashboard() {
  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-6 py-6 lg:px-10 lg:py-8">
        <header className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Layers3 className="size-5" aria-hidden="true" />
            </div>
            <div>
              <p className="font-heading text-sm font-semibold tracking-tight">Project Forge</p>
              <p className="text-xs text-muted-foreground">Workspace control center</p>
            </div>
          </div>
          <Badge variant="outline" className="gap-1.5 px-2.5 py-1">
            <span className="size-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
            API ready
          </Badge>
        </header>

        <section className="flex flex-1 flex-col gap-10 py-12 lg:py-16">
          <div className="max-w-3xl">
            <Badge variant="secondary" className="mb-5 gap-1.5 px-2.5 py-1">
              <Sparkles className="size-3.5" aria-hidden="true" />
              Core POC · Workspace ready
            </Badge>
            <h1 className="max-w-3xl font-heading text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
              Create projects, run code, and inspect live previews.
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">
              Start with a template, edit files with Monaco, run Bun commands, and load live project preview.
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)] lg:items-start">
            <ProjectCreateCard />
            <ProjectList />
          </div>
        </section>

        <footer className="flex flex-col gap-2 border-t pt-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>Project Forge · API-driven development workspace</p>
          <p className="font-mono">{API_BASE_URL}/api/v1</p>
        </footer>
      </div>
    </main>
  )
}
