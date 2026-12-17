<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# mentor-lagbe-client

Next.js 16 App Router frontend (React 19, TypeScript, Tailwind v4, shadcn/ui, Better Auth + MongoDB).
There is no test suite or CI yet.

## Commands

Uses npm (`package-lock.json`). Node 22+ is required by the `cn` package.

- `npm run dev` — Next dev server (Turbopack is the default in Next 16)
- `npm run build` / `npm start`
- `npm run lint` — ESLint 10 flat config; `next lint` no longer exists
- `npm run typecheck` — `tsc --noEmit`
- `npm run format` — Prettier, but only `**/*.{ts,tsx}`; for targeted or non-TS files use `npx prettier --write <paths>`

No test runner exists; use `npm run lint` and `npm run typecheck` as the baseline checks.
Known pre-existing failures (not yours to fix unless asked): `hooks/use-mobile.ts` fails
`react-hooks/set-state-in-effect`; `lib/actions/applications.ts` and
`components/tuitions/apply-tuition-button.tsx` have TS errors from in-progress work.
Run `npm run build` after changing routes or `next.config.ts`.

## Architecture

- This repo is only the **frontend**. All data fetching goes to a separate backend API
  at `NEXT_PUBLIC_BASE_URL` (falls back to `http://localhost:5000`) — see `lib/api/tuitions.ts`
  (reads) and `lib/actions/*.ts` (writes, plain `fetch` calls, not React server actions).
  No backend running ⇒ tuitions pages fail.
- Route groups: `app/(main)/` holds the public pages and its layout mounts `Navbar` + `Footer`;
  `app/(auth)/` holds sign-in/sign-up (no navbar); `app/dashboard/` has its own
  `SidebarProvider` layout (also no navbar), with per-role pages at
  `dashboard/{student,tutor,admin}`. The Navbar builds the dashboard link as
  `/dashboard/${user.role}`.
- There is no `middleware.ts`/`proxy.ts`.

## Auth

- `lib/auth.ts` is the server-only Better Auth config (Mongo adapter). Do not replace it with demo/mock auth.
- `lib/auth-client.ts` is the browser client; it uses `inferAdditionalFields` so `user.role`
  (declared via `additionalFields` in `lib/auth.ts`) is visible on session users.
- All session reads today are client-side via `authClient.useSession()`. There is **no**
  `lib/session.ts` / `getSessionUser()` helper — if you need server-side session, use
  `auth.api.getSession({ headers: await headers() })` and add the helper yourself.
- Sign-in/sign-up UI is in `components/auth-form.tsx`; the API handler is `app/api/auth/[...all]/route.ts`.
- `.env` (git-ignored) needs `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `BETTER_AUTH_DB_URL`
  (Mongo connection string, db `mentorlagbedb`), `NEXT_PUBLIC_BASE_URL`; Google login also
  reads `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`.
- Roles are `student` / `tutor` / `admin` on `user.role`. There is no shared `lib/user.ts` —
  the `Role` type is re-declared inline where needed (e.g. `app/components/DashboardSidebar.tsx`).

## UI stack gotchas

- shadcn style is `base-nova`, built on **Base UI** (`@base-ui/react`), not Radix. Compose with the `render` prop instead of `asChild`; don't add Radix packages.
- Add components with `npx shadcn@latest add <name>` (output goes to `components/ui/`) instead of hand-writing primitives.
- `cn` comes from the `cn` npm package. `lib/utils.ts` only re-exports it and must stay because `components.json` aliases `@/lib/utils`.
- `@/*` maps to the repo root — there is no `src/`. Routes in `app/`, shared components in `components/`, hooks in `hooks/`, helpers in `lib/`.
- Tailwind v4 is CSS-first: no `tailwind.config.*`. Theme tokens live in `app/globals.css` (`@theme inline`, `:root`, `.dark`). Prefer semantic utilities such as `bg-background` and `text-muted-foreground`.
- Dark mode is class-based (`.dark` in `globals.css`) but **no ThemeProvider is mounted** —
  `next-themes` is only imported by `components/ui/sonner.tsx`. Don't assume a `d` hotkey exists.

## Conventions

- Prettier: no semicolons, double quotes, LF, 80 columns, Tailwind class sorting via `cn`/`cva`. Match the formatted style.
- Don't edit `next-env.d.ts` — it is generated and git-ignored.
- Leave the generated `nextjs-agent-rules` block intact; `next dev` rewrites it.
- Next.js 16 differs from 14/15 knowledge (async request APIs, `middleware` → `proxy`, image defaults, no `next lint`). Check `node_modules/next/dist/docs/01-app/02-guides/upgrading/version-16.md` before using unfamiliar framework APIs.
