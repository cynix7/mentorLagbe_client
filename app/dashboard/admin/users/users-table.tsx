"use client"

import { useState } from "react"
import { toast } from "sonner"
import { BadgeCheck, Crown, MailWarning } from "lucide-react"

import type { ManagedUser, UserRole } from "@/lib/api/users"
import { cn } from "@/lib/utils"

const ROLE_OPTIONS: UserRole[] = ["student", "tutor", "admin"]

const ROLE_STYLES: Record<UserRole, string> = {
  student: "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  tutor:
    "border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300",
  admin:
    "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}

function formatDate(iso: string): string {
  if (!iso) return "—"
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

interface UsersTableProps {
  users: ManagedUser[]
}

export function UsersTable({ users }: UsersTableProps) {
  // Local mirror of each row's role so the toggle responds immediately.
  const [roleByUser, setRoleByUser] = useState<Record<string, UserRole>>(() =>
    Object.fromEntries(users.map((user) => [user.id, user.role]))
  )

  function handleRoleChange(userId: string, nextRole: UserRole) {
    const currentRole = roleByUser[userId]
    if (!currentRole || currentRole === nextRole) return

    // Optimistic update — the row flips right away.
    setRoleByUser((previous) => ({ ...previous, [userId]: nextRole }))

    // TODO: implement the actual role update here (Better Auth admin.setRole
    // or your protected Express admin endpoint), then drop the placeholder
    // toast below.
    toast.info(`Role change to "${nextRole}" is not implemented yet.`)
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="border-b border-border bg-muted/50">
            <tr className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              <th className="px-4 py-3">#</th>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Plan</th>
              <th className="px-4 py-3">Verified</th>
              <th className="px-4 py-3">Joined</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-border">
            {users.map((user, index) => {
              const role = roleByUser[user.id] ?? user.role
              return (
                <tr
                  key={user.id || `user-${index}`}
                  className="transition-colors hover:bg-muted/40"
                >
                  <td className="px-4 py-3 text-xs text-muted-foreground tabular-nums">
                    {index + 1}
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span
                        className={cn(
                          "flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                          ROLE_STYLES[role]
                        )}
                        aria-hidden="true"
                      >
                        {initials(user.name) || "?"}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-foreground">
                          {user.name}
                        </p>
                        <p
                          className="truncate text-xs text-muted-foreground"
                          title={user.email}
                        >
                          {user.email}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize",
                        ROLE_STYLES[role]
                      )}
                    >
                      {role}
                    </span>
                  </td>

                  <td className="px-4 py-3">
                    {user.premium ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                        <Crown className="size-3" />
                        Pro
                      </span>
                    ) : (
                      <span className="inline-flex rounded-full border border-border bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
                        Free
                      </span>
                    )}
                  </td>

                  <td className="px-4 py-3">
                    {user.emailVerified ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                        <BadgeCheck className="size-3.5" />
                        Verified
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                        <MailWarning className="size-3.5" />
                        Unverified
                      </span>
                    )}
                  </td>

                  <td className="px-4 py-3 text-xs whitespace-nowrap text-muted-foreground">
                    {formatDate(user.createdAt)}
                  </td>

                  <td className="px-4 py-3">
                    <div
                      role="group"
                      aria-label={`Change role for ${user.name}`}
                      className="inline-flex rounded-lg border border-border bg-background p-0.5"
                    >
                      {ROLE_OPTIONS.map((option) => {
                        const active = role === option
                        return (
                          <button
                            key={option}
                            type="button"
                            aria-pressed={active}
                            disabled={active}
                            onClick={() => handleRoleChange(user.id, option)}
                            className={cn(
                              "rounded-md px-2.5 py-1 text-xs font-semibold capitalize transition-colors outline-none",
                              "focus-visible:ring-2 focus-visible:ring-ring/50",
                              active
                                ? "cursor-default bg-primary text-primary-foreground"
                                : "text-muted-foreground hover:bg-muted hover:text-foreground"
                            )}
                          >
                            {option}
                          </button>
                        )
                      })}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="border-t border-border px-4 py-3 text-xs text-muted-foreground">
        Showing {users.length} {users.length === 1 ? "user" : "users"}
      </div>
    </div>
  )
}
