import type { BundledLanguage } from "shiki"

export type CodeLanguage = {
  monaco: string
  shiki: BundledLanguage
}

const LANGUAGE_BY_EXTENSION: Record<string, CodeLanguage> = {
  css: { monaco: "css", shiki: "css" },
  html: { monaco: "html", shiki: "html" },
  htm: { monaco: "html", shiki: "html" },
  js: { monaco: "javascript", shiki: "javascript" },
  jsx: { monaco: "javascript", shiki: "jsx" },
  json: { monaco: "json", shiki: "json" },
  md: { monaco: "markdown", shiki: "markdown" },
  mjs: { monaco: "javascript", shiki: "javascript" },
  py: { monaco: "python", shiki: "python" },
  sh: { monaco: "shell", shiki: "shellscript" },
  sql: { monaco: "sql", shiki: "sql" },
  ts: { monaco: "typescript", shiki: "typescript" },
  tsx: { monaco: "typescript", shiki: "tsx" },
  yaml: { monaco: "yaml", shiki: "yaml" },
  yml: { monaco: "yaml", shiki: "yaml" },
}

export function languageForPath(path: string): CodeLanguage {
  const extension = path.split(".").pop()?.toLowerCase() ?? ""
  return LANGUAGE_BY_EXTENSION[extension] ?? { monaco: "plaintext", shiki: "text" as BundledLanguage }
}
