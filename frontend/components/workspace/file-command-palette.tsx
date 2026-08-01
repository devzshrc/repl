"use client"

import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandShortcut } from "@/components/ui/command"

type FileCommandPaletteProps = {
  onOpenFile: (path: string) => void
  onOpenChange: (open: boolean) => void
  open: boolean
  paths: string[]
}

export function FileCommandPalette({ onOpenChange, onOpenFile, open, paths }: FileCommandPaletteProps) {
  return (
    <CommandDialog description="Search project files" onOpenChange={onOpenChange} open={open} title="Search files">
      <Command>
        <CommandInput placeholder="Search files..." />
        <CommandList>
          <CommandEmpty>No matching files.</CommandEmpty>
          <CommandGroup heading="Project files">
            {paths.map((path) => (
              <CommandItem key={path} onSelect={() => { onOpenFile(path); onOpenChange(false) }} value={path}>
                {path}
                <CommandShortcut>Enter</CommandShortcut>
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </Command>
    </CommandDialog>
  )
}
