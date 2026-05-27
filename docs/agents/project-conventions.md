---
name: project-conventions
description: Project-level coding conventions for movie-max (Next.js frontend). Enforces pnpm, ESLint, strict TypeScript, and modular component architecture. Use when writing any code in this project, reviewing PRs, or setting up tooling.
---

# Project Conventions

## 1. Package Manager

Use `pnpm` for all dependency operations:
- `pnpm add <pkg>` — install dependency
- `pnpm add -D <pkg>` — install dev dependency
- `pnpm run <script>` — run script
- `pnpm remove <pkg>` — uninstall

## 2. Linting

Use `eslint` directly (not `next lint`):
- `pnpm run lint` — check all files
- Never bypass rules with `// eslint-disable` or `// eslint-disable-next-line` comments.

## 3. TypeScript

- `strict: true` in tsconfig.json (already set)
- Full type safety — never use `any`.
- Prefer `unknown` over `any` when type is genuinely uncertain.
- Use `satisfies` operator for type validation without widening.
- Use `as const` for literal constants and tuples.
- All function return types must be inferred or explicitly typed — no implicit `any`.
- Props interfaces use `interface` (not `type`) for consistency.

## 4. Component Architecture

### Server Components (default)
- Fetch data directly in the component or via `lib/` utilities.
- Keep `'use client'` boundaries as deep as possible — only interactive leaf components.

### Client Components (`'use client'`)
- Minimize their scope. Prefer passing Server Components as `children`.
- Never put data fetching in Client Components unless required for real-time updates.

### File Organization
- One component per file, named after the file.
- Group by domain: `components/movies/MovieCard.tsx`, `components/ui/Button.tsx`
- Shared utilities go in `lib/`, not in components.
- Page-specific components live next to their page in `app/` directory.

### Code Style
- Named exports for components (no `export default`).
- Destructure props at the function signature.
- Extract reusable logic into custom hooks in `hooks/` or utilities in `lib/`.
- No commented-out code. Delete, don't comment.
- Avoid prop drilling — use Server Component composition or pass `children`.

## 5. Clean Code Guidelines

- Small, focused components with single responsibility.
- Meaningful names — avoid abbreviations.
- Keep functions under 30 lines where possible.
- Prefer `const` over `let`.
- Use early returns to reduce nesting.
- No magic strings/numbers — extract to constants or enums.
