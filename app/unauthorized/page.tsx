import Link from "next/link"
import type { Metadata } from "next"
import { ArrowLeft, Home, LogIn, ShieldAlert } from "lucide-react"

import { Button } from "@/components/ui/button"
import { getSession } from "@/lib/core/server"

export const metadata: Metadata = {
  title: "Access Denied | MentorLagbe",
}

const DASHBOARD_HREF: Record<string, string> = {
  student: "/dashboard/student",
  tutor: "/dashboard/tutor",
  admin: "/dashboard/admin",
}

export default async function UnauthorizedPage() {
  // requireRole() redirects here for both "not signed in" and "wrong role" —
  // the session tells us which message makes sense.
  const session = await getSession()
  const role = session?.user?.role as string | undefined
  const dashboardHref = role ? (DASHBOARD_HREF[role] ?? "/dashboard") : null

  return (
    <div className="flex min-h-svh flex-col">
      <header className="flex items-center justify-between px-5 py-4 sm:px-8">
        <Link
          href="/"
          className="text-sm font-bold tracking-tight text-foreground"
        >
          MentorLagbe
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground"
        >
          <Home className="size-3.5" />
          Home
        </Link>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="flex w-full max-w-lg flex-col items-center text-center">
          <div className="relative">
            <div className="flex size-16 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <ShieldAlert className="size-8" />
            </div>
            <span className="absolute -top-1.5 -right-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold tracking-wider text-amber-700 tabular-nums dark:text-amber-300">
              403
            </span>
          </div>

          <h1 className="mt-5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {session ? "You don't have access" : "Sign in to continue"}
          </h1>

          <p className="mt-3 max-w-md text-sm text-muted-foreground">
            {session ? (
              <>
                Your account is registered as a{" "}
                <span className="font-semibold text-foreground capitalize">
                  {role ?? "user"}
                </span>
                , which can&apos;t open this page. If you think this is a
                mistake, contact{" "}
                <a
                  href="mailto:support@mentorlagbe.com"
                  className="font-medium text-primary underline-offset-4 hover:underline"
                >
                  support@mentorlagbe.com
                </a>
                .
              </>
            ) : (
              <>
                This page is only available to signed-in users. Sign in with the
                account that has permission to view it.
              </>
            )}
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            {session && dashboardHref && (
              <Button
                nativeButton={false}
                className="rounded-xl"
                render={<Link href={dashboardHref} />}
              >
                Go to my dashboard
              </Button>
            )}

            {!session && (
              <Button
                nativeButton={false}
                className="rounded-xl"
                render={
                  // Return here after sign-in so the role-specific message
                  // and the correct dashboard link can be shown
                  <Link href="/sign-in?redirectTo=%2Funauthorized" />
                }
              >
                <LogIn className="size-4" />
                Sign in
              </Button>
            )}

            <Button
              nativeButton={false}
              variant="outline"
              className="rounded-xl"
              render={<Link href="/tuitions" />}
            >
              <ArrowLeft className="size-4" />
              Browse tuitions
            </Button>
          </div>

          <p className="mt-6 text-xs text-muted-foreground">
            Error 403 · Unauthorized
          </p>
        </div>
      </main>
    </div>
  )
}
