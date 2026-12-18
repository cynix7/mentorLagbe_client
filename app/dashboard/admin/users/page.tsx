import { ShieldCheck, Users } from "lucide-react"

import { getUsers, type ManagedUser, type UserRole } from "@/lib/api/users"

import { UsersTable } from "./users-table"

const ROLE_ORDER: UserRole[] = ["admin", "tutor", "student"]

const ROLE_COUNT_STYLES: Record<UserRole, string> = {
  admin:
    "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  tutor:
    "border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300",
  student: "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300",
}

function countByRole(users: ManagedUser[]): Record<UserRole, number> {
  return users.reduce(
    (counts, user) => {
      counts[user.role] += 1
      return counts
    },
    { admin: 0, tutor: 0, student: 0 } as Record<UserRole, number>
  )
}

export default async function AdminUsersPage() {
  let users: ManagedUser[] = []
  let loadError: string | null = null

  try {
    users = await getUsers()
  } catch (error) {
    loadError = error instanceof Error ? error.message : "Failed to load users."
  }

  const roleCounts = countByRole(users)

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          User Management
        </h1>
        <p className="text-sm text-muted-foreground">
          Review every registered account and switch a user between the student,
          tutor, and admin roles.
        </p>
      </div>

      {!loadError && users.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">
            <Users className="size-3.5" />
            {users.length} total
          </span>
          {ROLE_ORDER.map((role) => (
            <span
              key={role}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold capitalize ${ROLE_COUNT_STYLES[role]}`}
            >
              <span className="size-1.5 rounded-full bg-current" />
              {roleCounts[role]} {role}
            </span>
          ))}
        </div>
      )}

      {loadError ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-destructive/40 bg-destructive/5 px-6 py-14 text-center">
          <p className="font-semibold">Could not load users</p>
          <p className="max-w-md text-sm text-muted-foreground">{loadError}</p>
        </div>
      ) : users.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-14 text-center">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Users className="size-6" />
          </div>
          <p className="font-semibold">No users yet</p>
          <p className="max-w-md text-sm text-muted-foreground">
            Registered accounts will show up here once people start signing up.
          </p>
        </div>
      ) : (
        <>
          <UsersTable users={users} />
          <p className="flex items-start gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-primary" />
            Role changes should be applied through the Better Auth admin plugin
            or a protected admin endpoint — never from the browser alone.
          </p>
        </>
      )}
    </div>
  )
}
