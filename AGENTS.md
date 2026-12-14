<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# mentor-lagbe-client

Next.js 16 App Router app (React 19, TypeScript, Tailwind v4, shadcn/ui, Better Auth + MongoDB).
There is no test suite or CI yet.

## Commands

Uses npm (`package-lock.json`). Node 22+ is required by the `cn` package.

- `npm run dev` — Next dev server (Turbopack is the default in Next 16)
- `npm run build` / `npm start`
- `npm run lint` — ESLint 10 flat config; `next lint` no longer exists
- `npm run typecheck` — `tsc --noEmit`
- `npm run format` — Prettier, but only `**/*.{ts,tsx}`; for targeted or non-TS files use `npx prettier --write <paths>`

No test runner exists; use `npm run lint` and `npm run typecheck` as the baseline checks.
Run `npm run build` after changing routes or `next.config.ts`.

## Auth

- `lib/auth.ts` is the server-only Better Auth config (Mongo adapter). Do not replace it with demo/mock auth.
- `lib/auth-client.ts` is the browser client and infers the `role` field from the server config.
- Server components use `getSessionUser()` from `lib/session.ts`; client components use `authClient.useSession()`.
- Sign-in/sign-up UI is in `components/auth-form.tsx`; the API handler is `app/api/auth/[...all]/route.ts`.
- Requires MongoDB at `mongodb://localhost:27017` plus `BETTER_AUTH_SECRET` and `BETTER_AUTH_URL`; Google login also needs `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`.
- Roles are `student` / `tutor` / `admin` on `user.role`; shared role types and helpers live in `lib/user.ts`.

## UI stack gotchas

- shadcn style is `base-nova`, built on **Base UI** (`@base-ui/react`), not Radix. Compose with the `render` prop instead of `asChild`; don't add Radix packages.
- Add components with `npx shadcn@latest add <name>` (output goes to `components/ui/`) instead of hand-writing primitives.
- `cn` comes from the `cn` npm package. `lib/utils.ts` only re-exports it and must stay because `components.json` aliases `@/lib/utils`.
- `@/*` maps to the repo root — there is no `src/`. Routes in `app/`, shared components in `components/`, hooks in `hooks/`, helpers in `lib/`.
- Tailwind v4 is CSS-first: no `tailwind.config.*`. Theme tokens live in `app/globals.css` (`@theme inline`, `:root`, `.dark`). Prefer semantic utilities such as `bg-background` and `text-muted-foreground`.
- Dark mode is class-based via `components/theme-provider.tsx` (`next-themes`) and includes a global `d` hotkey; keep `suppressHydrationWarning` on `<html>`.

## Conventions

- Prettier: no semicolons, double quotes, LF, 80 columns, Tailwind class sorting via `cn`/`cva`. Match the formatted style.
- Don't edit `next-env.d.ts` — it is generated and git-ignored.
- Leave the generated `nextjs-agent-rules` block intact; `next dev` rewrites it.
- Next.js 16 differs from 14/15 knowledge (async request APIs, `middleware` → `proxy`, image defaults, no `next lint`). Check `node_modules/next/dist/docs/01-app/02-guides/upgrading/version-16.md` before using unfamiliar framework APIs.
