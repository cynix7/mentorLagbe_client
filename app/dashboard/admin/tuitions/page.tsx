import { BookOpen } from "lucide-react"

import { getTuitions } from "@/lib/api/tuitions"
import type { TuitionItem } from "@/lib/tuitions"
import { cn } from "@/lib/utils"

import { ApprovalActions } from "./approval-actions"

type RowStatus = "pending" | "approved" | "rejected"

interface AdminTuition extends TuitionItem {
  _id?: string | { $oid?: string }
  tutorEmail?: string
  bannerImage?: string
}

const STATUS_STYLES: Record<
  RowStatus,
  { label: string; badge: string; dot: string }
> = {
  pending: {
    label: "Pending",
    badge:
      "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
    dot: "bg-amber-500",
  },
  approved: {
    label: "Approved",
    badge:
      "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    dot: "bg-emerald-500",
  },
  rejected: {
    label: "Rejected",
    badge: "border-destructive/30 bg-destructive/10 text-destructive",
    dot: "bg-destructive",
  },
}

function normalizeStatus(status?: string): RowStatus {
  const found = (Object.keys(STATUS_STYLES) as RowStatus[]).find(
    (key) => key === (status ?? "").toLowerCase()
  )
  return found ?? "pending"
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
      {style.label}
    </span>
  )
}

function rowId(item: AdminTuition, index: number) {
  const oid =
    item._id && typeof item._id === "object" && "$oid" in item._id
      ? (item._id as { $oid?: string }).$oid
      : undefined
  const id =
    (typeof item._id === "string" && item._id.trim()) ||
    oid ||
    (typeof item.id === "string" && item.id.trim()) ||
    ""
  return id || `tuition-${index}`
}

function formatFee(item: AdminTuition) {
  const fee = item.monthlyFee ?? item.salary
  return typeof fee === "number" ? `৳${fee.toLocaleString()}` : "Negotiable"
}

function Field({ label, value }: { label: string; value?: string }) {
  return (
    <div className="space-y-0.5">
      <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </p>
      <p className="text-sm break-words text-foreground">{value || "—"}</p>
    </div>
  )
}

export default async function AdminTuitionsPage() {
  let tuitions: AdminTuition[] = []
  let loadError: string | null = null

  try {
    const data = await getTuitions()
    const raw = Array.isArray(data)
      ? data
      : (data?.tuitions ?? data?.data ?? null)
    if (Array.isArray(raw)) tuitions = raw
  } catch (error) {
    loadError =
      error instanceof Error ? error.message : "Failed to load tuitions."
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Tuition Approvals
        </h1>
        <p className="text-sm text-muted-foreground">
          Review tuition posts submitted by tutors and approve or reject them.
        </p>
      </div>

      {loadError ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-destructive/40 bg-destructive/5 px-6 py-14 text-center">
          <p className="font-semibold">Could not load tuitions</p>
          <p className="max-w-md text-sm text-muted-foreground">{loadError}</p>
        </div>
      ) : tuitions.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-14 text-center">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <BookOpen className="size-6" />
          </div>
          <p className="font-semibold">No tuition posts yet</p>
          <p className="max-w-md text-sm text-muted-foreground">
            Listings posted by tutors will show up here for review.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {tuitions.map((item, index) => {
            const id = rowId(item, index)
            return (
              <article
                key={id}
                className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-0.5">
                    <h2 className="line-clamp-2 text-sm font-semibold text-foreground">
                      {item.title || "Untitled tuition"}
                    </h2>
                    <p className="truncate text-sm text-muted-foreground">
                      {item.tutorName || "Unknown tutor"}
                    </p>
                    {item.tutorEmail && (
                      <p className="truncate text-xs text-muted-foreground">
                        {item.tutorEmail}
                      </p>
                    )}
                  </div>
                  <StatusPill status={item.approvalStatus} />
                </div>

                <div className="grid gap-3 border-t border-border pt-3 sm:grid-cols-2">
                  <Field label="Subject" value={item.subject} />
                  <Field label="Class Level" value={item.classLevel} />
                  <Field label="Mode" value={item.mode} />
                  <Field label="Location" value={item.location} />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                  <span className="font-mono text-sm font-semibold tabular-nums">
                    {formatFee(item)}
                  </span>
                  <ApprovalActions
                    tuitionId={id}
                    currentStatus={item.approvalStatus}
                  />
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
