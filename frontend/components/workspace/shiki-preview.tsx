"use client"

import { useEffect, useState } from "react"
import { codeToHtml } from "shiki"

import type { CodeLanguage } from "@/lib/code-language"
import { Spinner } from "@/components/ui/spinner"

type ShikiPreviewProps = {
  content: string
  language: CodeLanguage
}

export function ShikiPreview({ content, language }: ShikiPreviewProps) {
  const [html, setHtml] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function highlight() {
      try {
        const highlighted = await codeToHtml(content, {
          lang: language.shiki,
          theme: "github-dark",
        })
        if (!cancelled) setHtml(highlighted)
      } catch {
        if (!cancelled) setHtml(null)
      }
    }

    void highlight()
    return () => {
      cancelled = true
    }
  }, [content, language])

  if (!html) {
    return (
      <div className="flex h-full min-h-[29rem] items-center justify-center rounded-md bg-[#24292e] text-slate-300">
        <Spinner />
      </div>
    )
  }

  return (
    <div
      className="shiki-preview h-full min-h-0 overflow-auto rounded-md bg-[#111] p-4 text-xs leading-6"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
