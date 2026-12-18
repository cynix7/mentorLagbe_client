"use client"

import { useState } from "react"
import { toast } from "sonner"
import {
  BadgeCheck,
  ChevronDown,
  Crown,
  MailWarning,
  ShieldAlert,
} from "lucide-react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { ManagedUser, UserRole } from "@/lib/api/users"
import { updateUserRole } from "@/lib/api/user"
import { cn } from "@/lib/utils"

const ROLE_OPTIONS: UserRole[] = ["student", "tutor", "admin"]

const ROLE_STYLES: Record<UserRole, string> = {
  student: "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  tutor:
    "border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300",
  admin:
    "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
}

interface PendingRoleChange {
  user: ManagedUser
  from: UserRole
  to: UserRole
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
  // Local mirror of each row's role so the dropdown reflects changes at once.
  const [roleByUser, setRoleByUser] = useState<Record<string, UserRole>>(() =>
    Object.fromEntries(users.map((user) => [user.id, user.role]))
  )
  // The change the admin picked but hasn't confirmed yet.
  const [pendingChange, setPendingChange] = useState<PendingRoleChange | null>(
    null
  )
  const [isSaving, setIsSaving] = useState(false)

  function requestRoleChange(user: ManagedUser, nextRole: UserRole) {
    const currentRole = roleByUser[user.id] ?? user.role
    if (currentRole === nextRole) return
    setPendingChange({ user, from: currentRole, to: nextRole })
  }

  async function confirmRoleChange() {
    if (!pendingChange || isSaving) return

    const { user, from, to } = pendingChange
    setPendingChange(null)
    setIsSaving(true)

    // Optimistic update — the row flips right away.
    setRoleByUser((previous) => ({ ...previous, [user.id]: to }))

    try {
      await updateUserRole(user.id, to)
      toast.success(`Role updated — ${user.name} is now ${to}.`)
    } catch (error) {
      // Roll back so the table never shows a role that didn't stick.
      setRoleByUser((previous) => ({ ...previous, [user.id]: from }))
      toast.error(
        error instanceof Error
          ? error.message
          : `Could not update ${user.name}'s role.`
      )
    } finally {
      setIsSaving(false)
    }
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
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        aria-label={`Change role for ${user.name}`}
                        className={cn(
                          "inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5",
                          "text-xs font-semibold text-foreground capitalize shadow-xs transition-colors outline-none",
                          "hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50",
                          isSaving && "pointer-events-none opacity-60"
                        )}
                      >
                        {role}
                        <ChevronDown className="size-3.5 text-muted-foreground" />
                      </DropdownMenuTrigger>

                      <DropdownMenuContent align="end" className="min-w-40">
                        <DropdownMenuRadioGroup
                          value={role}
                          onValueChange={(value) =>
                            requestRoleChange(user, value as UserRole)
                          }
                        >
                          <DropdownMenuLabel>Change role</DropdownMenuLabel>
                          {ROLE_OPTIONS.map((option) => (
                            <DropdownMenuRadioItem
                              key={option}
                              value={option}
                              className="capitalize"
                            >
                              {option}
                            </DropdownMenuRadioItem>
                          ))}
                        </DropdownMenuRadioGroup>
                      </DropdownMenuContent>
                    </DropdownMenu>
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

      <AlertDialog
        open={pendingChange !== null}
        onOpenChange={(open) => {
          if (!open) setPendingChange(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia>
              <ShieldAlert className="size-5 text-amber-600 dark:text-amber-400" />
            </AlertDialogMedia>
            <AlertDialogTitle>Change this user&apos;s role?</AlertDialogTitle>
            <AlertDialogDescription>
              {pendingChange && (
                <>
                  <span className="font-medium text-foreground">
                    {pendingChange.user.name}
                  </span>{" "}
                  will move from the{" "}
                  <span className="font-medium text-foreground capitalize">
                    {pendingChange.from}
                  </span>{" "}
                  role to the{" "}
                  <span className="font-medium text-foreground capitalize">
                    {pendingChange.to}
                  </span>{" "}
                  role. This takes effect immediately and changes what they can
                  access.
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={isSaving}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={isSaving}
              onClick={confirmRoleChange}
              className="gap-1.5"
            >
              {isSaving ? "Saving…" : "Confirm change"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
