"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function Error({ reset }: { reset: () => void }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6">
      <Card className="w-full max-w-md">
        <CardHeader><CardTitle>Workspace crashed</CardTitle></CardHeader>
        <CardContent><Button onClick={reset}>Try again</Button></CardContent>
      </Card>
    </main>
  )
}
