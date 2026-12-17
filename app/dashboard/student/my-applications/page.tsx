import Link from "next/link"
import { headers } from "next/headers"
import { Inbox } from "lucide-react"

import { auth } from "@/lib/auth"
import { getApplications } from "@/lib/actions/applications"
import { cn } from "@/lib/utils"

import { CancelApplicationButton } from "./cancel-application-button"

type RowStatus = "Pending" | "Accepted" | "Rejected"

interface ApplicationRow {
  _id?: string
  id?: string
  tuitionId?: string
  title?: string
  tutorName?: string
  tutorEmail?: string
  monthlyFee?: number
  appliedDate?: string
  status?: string
}

const STATUS_STYLES: Record<RowStatus, { badge: string; dot: string }> = {
  Pending: {
    badge:
      "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
    dot: "bg-amber-500",
  },
  Accepted: {
    badge:
      "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    dot: "bg-emerald-500",
  },
  Rejected: {
    badge: "border-destructive/30 bg-destructive/10 text-destructive",
    dot: "bg-destructive",
  },
}

function normalizeStatus(status?: string): RowStatus {
  const found = (Object.keys(STATUS_STYLES) as RowStatus[]).find(
    (key) => key.toLowerCase() === (status ?? "").toLowerCase()
  )
  return found ?? "Pending"
}

function StatusPill({ status }: { status?: string }) {
  const normalized = normalizeStatus(status)
  const style = STATUS_STYLES[normalized]
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium",
        style.badge
      )}
    >
      <span className={cn("size-1.5 rounded-full", style.dot)} />
      {normalized}
    </span>
  )
}

function formatAppliedDate(value?: string) {
  if (!value) return "—"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

function formatFee(fee?: number) {
  return typeof fee === "number" ? `৳${fee.toLocaleString()}` : "—"
}

function rowId(item: ApplicationRow) {
  return item._id ?? item.id ?? item.tuitionId ?? ""
}

export default async function MyApplicationsPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  })
  const email = session?.user?.email ?? ""

  let applications: ApplicationRow[] = []
  let loadError: string | null = null

  try {
    const data = email
      ? await getApplications(`applicantEmail=${encodeURIComponent(email)}`)
      : []
    const raw = Array.isArray(data)
      ? data
      : (data?.applications ?? data?.data ?? null)
    if (Array.isArray(raw)) applications = raw
  } catch (error) {
    loadError =
      error instanceof Error ? error.message : "Failed to load applications."
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          My Applications
        </h1>
        <p className="text-sm text-muted-foreground">
          Track every tuition you have applied for and its current status.
        </p>
      </div>

      {loadError ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-destructive/40 bg-destructive/5 px-6 py-14 text-center">
          <p className="font-semibold">Could not load your applications</p>
          <p className="max-w-md text-sm text-muted-foreground">{loadError}</p>
        </div>
      ) : applications.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-14 text-center">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Inbox className="size-6" />
          </div>
          <p className="font-semibold">No applications yet</p>
          <p className="max-w-md text-sm text-muted-foreground">
            Browse open tuitions and apply to see them listed here.
          </p>
          <Link
            href="/tuitions"
            className="text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            Browse Tuitions
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {applications.map((item, index) => {
            const id = rowId(item) || `application-${index}`
            const pending = normalizeStatus(item.status) === "Pending"
            return (
              <article
                key={id}
                className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm"
              >
                <div className="space-y-1">
                  <h2 className="line-clamp-2 text-sm font-semibold text-foreground">
                    {item.title || "Untitled tuition"}
                  </h2>
                  <p className="truncate text-sm text-muted-foreground">
                    {item.tutorName || "Unknown tutor"}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {item.tutorEmail}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-border pt-3 text-sm">
                  <span className="font-mono font-semibold tabular-nums">
                    {formatFee(item.monthlyFee)}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Applied {formatAppliedDate(item.appliedDate)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <StatusPill status={item.status} />
                  {pending && <CancelApplicationButton applicationId={item._id ?? ''} />}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
