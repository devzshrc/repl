import { Skeleton } from "@/components/ui/skeleton"

export default function Loading() {
  return (
    <main className="min-h-screen bg-background px-6 py-6 lg:px-10 lg:py-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <Skeleton className="h-10 w-full" />
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
          <Skeleton className="h-96 w-full" />
          <Skeleton className="h-72 w-full" />
        </div>
      </div>
    </main>
  )
}
