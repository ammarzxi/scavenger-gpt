<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->


# ScavengerGPT — Project Instructions

## Tech Stack
- Next.js App Router
- JavaScript only (no TypeScript)
- Tailwind CSS v4
- Supabase
- Lucide React

## General Rules
- Read existing code before making changes.
- Keep implementations simple and readable.
- Avoid unnecessary dependencies and abstractions.
- Don't create unnecessary files.
- Don't rewrite unrelated components.
- Use Server Components by default.
- Use Client Components only when needed.
- Follow the installed Next.js documentation for APIs and conventions.

## Code Style & Conventions

- Treat my existing projects, especially `clipnotes` as references for my coding style and conventions.
- Follow my existing naming conventions, component structure, folder organization, formatting and coding patterns.
- Prioritize consistency with my code over introducing new patterns.
- Write code that feels like it belongs in my projects, not generic AI-generated code.
- Keep implementations straightforward, readable and minimal.
- Avoid overengineering, unnecessary abstractions, excessive comments and redundant helper functions.
- Don't introduce design patterns, libraries or conventions without a clear reason.
- Don't create unnecessary files or split code into multiple files without a practical benefit.
- Use descriptive but simple variable and function names.
- Comments should explain something genuinely useful, not narrate obvious code.
- Before implementing something, inspect the existing project and relevant reference code.
- When unsure about a convention, ask rather than inventing one.

**Most importantly:** Preserve my coding style. Don't rewrite working code just to make it look more sophisticated or follow your preferred conventions.

## Database & Security
- Never expose secret environment variables.
- Never trust user IDs supplied by the client.
- Use Supabase Row Level Security.
- Don't modify database schemas without asking first.

## Development Workflow
- Explain the approach before significant changes.
- Report what was changed and what was tested.
- Don't commit, reset, or force-push without permission.