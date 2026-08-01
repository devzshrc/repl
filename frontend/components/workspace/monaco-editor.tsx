"use client"

import dynamic from "next/dynamic"
import { useEffect, useRef } from "react"
import type { OnMount } from "@monaco-editor/react"

import type { CodeLanguage } from "@/lib/code-language"
import { ShikiPreview } from "@/components/workspace/shiki-preview"

const Editor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
})

type MonacoEditorProps = {
  content: string
  language: CodeLanguage
  onChange: (content: string) => void
  onSave: () => void
  path: string
}

export function MonacoEditor({ content, language, onChange, onSave, path }: MonacoEditorProps) {
  const onSaveRef = useRef(onSave)

  useEffect(() => {
    onSaveRef.current = onSave
  }, [onSave])

  const handleMount: OnMount = (editor, monaco) => {
    editor.addAction({
      id: "save-file",
      keybindings: [monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS],
      label: "Save file",
      run: () => {
        onSaveRef.current()
      },
    })
  }

  return (
    <Editor
      height="100%"
      language={language.monaco}
      loading={<ShikiPreview content={content} language={language} />}
      onChange={(value) => onChange(value ?? "")}
      onMount={handleMount}
      options={{
        automaticLayout: true,
        fontFamily: "var(--font-geist-mono), monospace",
        fontSize: 13,
        minimap: { enabled: false },
        padding: { top: 12 },
        scrollBeyondLastLine: false,
        smoothScrolling: true,
        tabSize: 2,
      }}
      path={path}
      theme="vs-dark"
      value={content}
      width="100%"
    />
  )
}
