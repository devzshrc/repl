# Replit Clone POC

Backend and Next.js frontend use Bun.

Core features:

- Project provisioning with React + Vite template.
- SQLite project metadata and filesystem workspaces.
- Secure file tree, read, write, create, rename, and delete APIs.
- Monaco editor with Shiki syntax-highlighted loading state.
- Unsaved file tracking, optimistic editor workflow, and SHA-256 version conflicts.
- Allowlisted Bun terminal commands with no shell, workspace cwd, timeout, and output limits.
- SSE terminal output streaming.
- Bun dev-server lifecycle with random preview port, iframe preview, and retained logs.
- Shadcn UI throughout frontend.

## Install

```sh
cd backend && bun install
cd ../frontend && bun install
```

## Run

```sh
cd backend && bun run dev
cd frontend && bun run dev
```

Open frontend at `http://localhost:3001` when Next selects port 3001. Backend defaults to `http://localhost:3000`.

Terminal accepts allowlisted commands only. Use Preview button for long-running `bun run dev`; terminal command timeout is intentional.
