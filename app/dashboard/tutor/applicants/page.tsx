import { headers } from "next/headers"
import { Users } from "lucide-react"

import { auth } from "@/lib/auth"
import { getApplications } from "@/lib/actions/applications"
import { cn } from "@/lib/utils"

import { ApplicationActions } from "./application-actions"

type RowStatus = "Pending" | "Accepted" | "Rejected"

interface ApplicantRow {
  _id?: string
  id?: string
  tuitionId?: string
  title?: string
  studentName?: string
  studentEmail?: string
  phone?: string
  preferredSchedule?: string
  learningNote?: string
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

function rowId(item: ApplicantRow) {
  return item._id ?? item.id ?? item.tuitionId ?? ""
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

export default async function ApplicantsPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  })
  const email = session?.user?.email ?? ""

  let applicants: ApplicantRow[] = []
  let loadError: string | null = null

  try {
    const data = email
      ? await getApplications(`tutorEmail=${encodeURIComponent(email)}`)
      : []
    const raw = Array.isArray(data)
      ? data
      : (data?.applications ?? data?.data ?? null)
    if (Array.isArray(raw)) applicants = raw
  } catch (error) {
    loadError =
      error instanceof Error ? error.message : "Failed to load applicants."
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Manage Applicants
        </h1>
        <p className="text-sm text-muted-foreground">
          Review students who applied to your tuitions and accept or reject
          them.
        </p>
      </div>

      {loadError ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-destructive/40 bg-destructive/5 px-6 py-14 text-center">
          <p className="font-semibold">Could not load applicants</p>
          <p className="max-w-md text-sm text-muted-foreground">{loadError}</p>
        </div>
      ) : applicants.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-14 text-center">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Users className="size-6" />
          </div>
          <p className="font-semibold">No applicants yet</p>
          <p className="max-w-md text-sm text-muted-foreground">
            Students who apply to your tuition posts will show up here.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {applicants.map((item, index) => {
            const id = rowId(item) || `application-${index}`
            const status = normalizeStatus(item.status)
            return (
              <article
                key={id}
                className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-0.5">
                    <h2 className="truncate text-sm font-semibold text-foreground">
                      {item.title || "Untitled tuition"}
                    </h2>
                    <p className="truncate text-sm text-muted-foreground">
                      {item.studentName || "Unknown student"}
                    </p>
                  </div>
                  <StatusPill status={item.status} />
                </div>

                <div className="grid gap-3 border-t border-border pt-3 sm:grid-cols-2">
                  <Field label="Email" value={item.studentEmail} />
                  <Field label="Phone" value={item.phone} />
                  <Field
                    label="Preferred Schedule"
                    value={item.preferredSchedule}
                  />
                  <Field label="Note" value={item.learningNote} />
                </div>

                {status === "Pending" && (
                  <div className="flex items-center justify-end gap-2 border-t border-border pt-3">
                    <ApplicationActions applicationId={item._id ?? ''} />
                  </div>
                )}
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
