"use client"

import { useState, type FormEvent } from "react"
import { Bot, Send, Sparkles } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"

type Message = { content: string; role: "assistant" | "user" }

export function AIChatPanel() {
  const [input, setInput] = useState("")
  const [messages, setMessages] = useState<Message[]>([
    { content: "Describe change you want. Agent actions will appear here with approval controls.", role: "assistant" },
  ])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const content = input.trim()
    if (!content) return
    setMessages((current) => [...current, { content, role: "user" }])
    setInput("")
  }

  return (
    <div className="flex h-full min-h-0 flex-col bg-[#111]">
      <div className="flex items-center justify-between border-b border-[#222] px-3 py-2">
        <div className="flex items-center gap-2 text-xs font-medium"><Bot className="size-3.5 text-violet-300" aria-hidden="true" />AI Assistant</div>
        <Badge className="border-[#2a2a2a] bg-transparent text-[10px] text-[#777]" variant="outline">P0 shell</Badge>
      </div>
      <div className="flex-1 space-y-3 overflow-auto p-3">
        {messages.map((message, index) => (
          <div className={`flex gap-2 text-xs ${message.role === "user" ? "justify-end" : ""}`} key={`${message.role}-${index}`}>
            {message.role === "assistant" ? <Sparkles className="mt-0.5 size-3 shrink-0 text-violet-300" aria-hidden="true" /> : null}
            <p className={`max-w-[85%] rounded-md px-2.5 py-2 leading-5 ${message.role === "user" ? "bg-[#242424] text-[#e5e5e5]" : "bg-violet-500/10 text-[#bdb5d8]"}`}>{message.content}</p>
          </div>
        ))}
      </div>
      <form className="flex gap-2 border-t border-[#222] p-2" onSubmit={submit}>
        <Input className="h-8 border-[#2a2a2a] bg-[#0b0b0b] text-xs" onChange={(event) => setInput(event.target.value)} placeholder="Ask AI to build..." value={input} />
        <Button aria-label="Send to AI assistant" disabled={!input.trim()} size="icon-sm" type="submit"><Send aria-hidden="true" /></Button>
      </form>
    </div>
  )
}
