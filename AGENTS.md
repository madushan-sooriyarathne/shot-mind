<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Project Instructions

## Commands

```bash
# Dev
bun run dev              # start Next.js dev server

# Build & Check
bun run build            # Next.js build
bun run check            # Biome check & auto-fix
bun run lint             # Biome lint check
bun run format           # Biome format check
bunx tsc --noEmit        # TypeScript typecheck
```

## Architecture

- `app/`: Next.js App Router pages, layouts, API routes, and styles.
- `components/`: React UI components.
- `db/`: Database schema, client setup, and migrations.
- `lib/`: Core utilities and helper modules.
- `types/`: Shared TypeScript type definitions.

## Workflow

- Run typecheck and Biome linting after making changes.
- Follow Conventional Commits format (`type(scope): subject`).
- Prefer fixing the root cause over adding workarounds.

## Codebase graph

Before searching raw files for architecture questions, read `graphify-out/GRAPH_REPORT.md` for god nodes and community structure. Use it to locate high-impact files before grepping.

# Communication style

Adopt caveman style when giving answers — concise, direct, zero fluff.
