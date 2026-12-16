"use client"

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react"
import Link from "next/link"
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock,
  Eye,
  Globe,
  ImageIcon,
  Loader2,
  MapPin,
  PlusCircle,
  Power,
  RefreshCw,
  Search,
  SquarePen,
  Trash2,
  XCircle,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { authClient } from "@/lib/auth-client"
import type { TuitionItem, TuitionMode } from "@/lib/tuitions"
import { cn } from "@/lib/utils"
import { getTuitions } from "@/lib/api/tuitions"

interface TutorTuition extends TuitionItem {
  _id?: string
  daysPerWeek?: number
  bannerImage?: string
  tutorId?: string
  tutorEmail?: string
  createdAt?: string
}

const TUITION_MODES: TuitionMode[] = [
  "Online",
  "Offline",
  "Home Tuition",
  "Group Batch",
]

type ApprovalFilter = "all" | "pending" | "approved" | "rejected"

interface EditFormValues {
  title: string
  subject: string
  classLevel: string
  mode: TuitionMode
  location: string
  monthlyFee: string
  daysPerWeek: string
  description: string
  bannerImage: string
}

type EditFormErrors = Partial<Record<keyof EditFormValues, string>>

const APPROVAL_BADGE_CONFIG: Record<
  "pending" | "approved" | "rejected",
  { label: string; className: string; dotClassName: string; icon: typeof Clock }
> = {
  pending: {
    label: "Pending",
    className:
      "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
    dotClassName: "bg-amber-500",
    icon: Clock,
  },
  approved: {
    label: "Approved",
    className:
      "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    dotClassName: "bg-emerald-500",
    icon: CheckCircle2,
  },
  rejected: {
    label: "Rejected",
    className: "border-destructive/30 bg-destructive/10 text-destructive",
    dotClassName: "bg-destructive",
    icon: XCircle,
  },
}

const controlClassName =
  "w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-base transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30"

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value)
    return parsed.protocol === "http:" || parsed.protocol === "https:"
  } catch {
    return false
  }
}

function validateEditForm(values: EditFormValues): EditFormErrors {
  const errors: EditFormErrors = {}

  if (values.title.trim().length < 5) {
    errors.title = "Title must be at least 5 characters."
  }
  if (!values.subject.trim()) {
    errors.subject = "Subject is required."
  }
  if (!values.classLevel.trim()) {
    errors.classLevel = "Class level is required."
  }
  if (!TUITION_MODES.includes(values.mode)) {
    errors.mode = "Select a valid tuition mode."
  }
  if (values.mode !== "Online" && !values.location.trim()) {
    errors.location = "Location is required for in-person tuitions."
  }

  const fee = Number(values.monthlyFee)
  if (!values.monthlyFee.trim() || Number.isNaN(fee) || fee <= 0) {
    errors.monthlyFee = "Enter a valid monthly fee greater than 0."
  }

  const days = Number(values.daysPerWeek)
  if (
    !values.daysPerWeek.trim() ||
    !Number.isInteger(days) ||
    days < 1 ||
    days > 7
  ) {
    errors.daysPerWeek = "Days per week must be a whole number from 1 to 7."
  }

  if (values.description.trim().length < 20) {
    errors.description = "Description must be at least 20 characters."
  }

  if (!values.bannerImage.trim()) {
    errors.bannerImage = "Banner image URL is required."
  } else if (!isValidHttpUrl(values.bannerImage.trim())) {
    errors.bannerImage = "Enter a valid http:// or https:// image URL."
  }

  return errors
}

function toEditFormValues(tuition: TutorTuition): EditFormValues {
  return {
    title: tuition.title ?? "",
    subject: tuition.subject ?? "",
    classLevel: tuition.classLevel ?? "",
    mode: tuition.mode ?? "Home Tuition",
    location: tuition.location ?? "",
    monthlyFee:
      tuition.monthlyFee !== undefined
        ? String(tuition.monthlyFee)
        : tuition.salary !== undefined
          ? String(tuition.salary)
          : "",
    daysPerWeek:
      tuition.daysPerWeek !== undefined ? String(tuition.daysPerWeek) : "",
    description: tuition.description ?? "",
    bannerImage: tuition.bannerImage ?? "",
  }
}

function normalizeTuitionItem(
  item: Partial<TutorTuition>,
  index: number
): TutorTuition {
  const resolvedId =
    typeof item.id === "string" && item.id.trim()
      ? item.id
      : typeof item._id === "string" && item._id.trim()
        ? item._id
        : `tuition-${index}`

  return {
    ...(item as TutorTuition),
    id: resolvedId,
    title: item.title ?? "",
    subject: item.subject ?? "",
    classLevel: item.classLevel ?? "",
    mode: item.mode ?? "Home Tuition",
  }
}

function isTuitionActive(tuition: TutorTuition): boolean {
  if (typeof tuition.isActive === "boolean") return tuition.isActive
  return tuition.status !== "closed"
}

export default function MyTuitionsPage() {
  const { data: session, isPending: isSessionPending } = authClient.useSession()
  const tutorId = session?.user?.id
  const tutorEmail = session?.user?.email

  const [tuitions, setTuitions] = useState<TutorTuition[]>([])
  const [fetchedKey, setFetchedKey] = useState<string | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [reloadTick, setReloadTick] = useState(0)
  const [actionBanner, setActionBanner] = useState<{
    type: "success" | "error"
    text: string
  } | null>(null)

  const [approvalFilter, setApprovalFilter] = useState<ApprovalFilter>("all")
  const [searchQuery, setSearchQuery] = useState("")

  const [togglingId, setTogglingId] = useState<string | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const [viewingTuition, setViewingTuition] = useState<TutorTuition | null>(
    null
  )
  const [editingTuition, setEditingTuition] = useState<TutorTuition | null>(
    null
  )
  const [editValues, setEditValues] = useState<EditFormValues | null>(null)
  const [editErrors, setEditErrors] = useState<EditFormErrors>({})
  const [isSavingEdit, setIsSavingEdit] = useState(false)

  const fetchKey =
    !isSessionPending && (tutorId || tutorEmail)
      ? `${tutorId ?? ""}:${tutorEmail ?? ""}:${reloadTick}`
      : null
  const isLoading = fetchKey !== null && fetchedKey !== fetchKey

  const handleRefresh = useCallback(() => {
    setLoadError(null)
    setReloadTick((prev) => prev + 1)
  }, [])

  useEffect(() => {
    if (!fetchKey) return

    let cancelled = false

    const fetchTuitions = async () => {
      try {
        const data = (await getTuitions()) as
          | Partial<TutorTuition>[]
          | {
            tuitions?: Partial<TutorTuition>[]
            data?: Partial<TutorTuition>[]
            message?: string
            error?: string
          }
        const rawItems = Array.isArray(data)
          ? data
          : (data?.tuitions ?? data?.data ?? null)

        if (!rawItems) {
          throw new Error(
            (!Array.isArray(data) && (data?.message || data?.error)) ||
            "Failed to fetch tuitions."
          )
        }

        if (!cancelled) {
          setTuitions(rawItems.map(normalizeTuitionItem))
          setLoadError(null)
          setFetchedKey(fetchKey)
        }
      } catch (error) {
        if (!cancelled) {
          setLoadError(
            error instanceof Error ? error.message : "Failed to fetch tuitions."
          )
          setFetchedKey(fetchKey)
        }
      }
    }

    fetchTuitions()

    return () => {
      cancelled = true
    }
  }, [fetchKey])

  const statusCounts = useMemo(() => {
    const counts = {
      all: tuitions.length,
      pending: 0,
      approved: 0,
      rejected: 0,
    }
    for (const item of tuitions) {
      const status = item.approvalStatus ?? "pending"
      counts[status] += 1
    }
    return counts
  }, [tuitions])

  const filteredTuitions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return tuitions.filter((item) => {
      const approval = item.approvalStatus ?? "pending"
      const matchesFilter =
        approvalFilter === "all" || approval === approvalFilter
      const matchesQuery =
        !q ||
        (item.title ?? "").toLowerCase().includes(q) ||
        (item.subject ?? "").toLowerCase().includes(q) ||
        (item.location ?? "").toLowerCase().includes(q)
      return matchesFilter && matchesQuery
    })
  }, [approvalFilter, searchQuery, tuitions])

  function openEditDrawer(tuition: TutorTuition) {
    setEditingTuition(tuition)
    setEditValues(toEditFormValues(tuition))
    setEditErrors({})
    setActionBanner(null)
  }

  function updateEditField<K extends keyof EditFormValues>(
    field: K,
    value: EditFormValues[K]
  ) {
    setEditValues((prev) => (prev ? { ...prev, [field]: value } : prev))
    if (editErrors[field]) {
      setEditErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  async function handleSaveEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!editingTuition || !editValues) return

    const validationErrors = validateEditForm(editValues)
    if (Object.keys(validationErrors).length > 0) {
      setEditErrors(validationErrors)
      return
    }

    setIsSavingEdit(true)
    setActionBanner(null)
    try {
      const updatedFields = {
        title: editValues.title.trim(),
        subject: editValues.subject.trim(),
        classLevel: editValues.classLevel.trim(),
        mode: editValues.mode,
        location:
          editValues.location.trim() ||
          (editValues.mode === "Online" ? "Online" : ""),
        monthlyFee: Number(editValues.monthlyFee),
        daysPerWeek: Number(editValues.daysPerWeek),
        description: editValues.description.trim(),
        bannerImage: editValues.bannerImage.trim(),
      }

      // TODO: Call UPDATE (PATCH/PUT) API here with editingTuition.id and updatedFields

      setTuitions((prev) =>
        prev.map((item) =>
          item.id === editingTuition.id ? { ...item, ...updatedFields } : item
        )
      )
      setEditingTuition(null)
      setEditValues(null)
      setActionBanner({
        type: "success",
        text: "Tuition details updated successfully.",
      })
    } finally {
      setIsSavingEdit(false)
    }
  }

  async function handleToggleActive(tuition: TutorTuition) {
    const currentlyActive = isTuitionActive(tuition)
    const nextStatus = currentlyActive ? "closed" : "active"

    setTogglingId(tuition.id)
    setActionBanner(null)
    try {
      // TODO: Call UPDATE (PATCH) API here to toggle tuition.id status to nextStatus

      setTuitions((prev) =>
        prev.map((item) =>
          item.id === tuition.id
            ? {
              ...item,
              status: nextStatus,
              isActive: nextStatus === "active",
            }
            : item
        )
      )
      setActionBanner({
        type: "success",
        text: `Tuition marked as ${nextStatus === "active" ? "Active" : "Closed"}.`,
      })
    } finally {
      setTogglingId(null)
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id)
    setActionBanner(null)
    try {
      // TODO: Call DELETE API here to delete tuition by id

      setTuitions((prev) => prev.filter((item) => item.id !== id))
      setConfirmDeleteId(null)
      setActionBanner({
        type: "success",
        text: "Tuition post deleted.",
      })
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <Button
            variant="ghost"
            size="sm"
            nativeButton={false}
            render={<Link href="/dashboard/tutor" />}
            className="-ml-2 text-muted-foreground"
          >
            <ArrowLeft className="size-4" />
            Back to Overview
          </Button>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            My Created Tuitions
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage your created tuition listings, toggle availability, or make
            updates.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isLoading}
            onClick={handleRefresh}
          >
            <RefreshCw className={cn("size-4", isLoading && "animate-spin")} />
            Refresh
          </Button>
          <Button
            size="sm"
            nativeButton={false}
            render={<Link href="/dashboard/tutor/post-tuition" />}
          >
            <PlusCircle className="size-4" />
            Post a Tuition
          </Button>
        </div>
      </div>

      {actionBanner && (
        <div
          role={actionBanner.type === "error" ? "alert" : "status"}
          className={cn(
            "flex items-start gap-2.5 rounded-xl border p-3.5 text-sm",
            actionBanner.type === "error"
              ? "border-destructive/40 bg-destructive/10 text-destructive"
              : "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
          )}
        >
          {actionBanner.type === "error" ? (
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
          ) : (
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
          )}
          <span>{actionBanner.text}</span>
        </div>
      )}

      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-card p-4 lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { key: "all", label: "All" },
              { key: "approved", label: "Approved" },
              { key: "pending", label: "Pending" },
              { key: "rejected", label: "Rejected" },
            ] as const
          ).map((tab) => {
            const active = approvalFilter === tab.key
            return (
              <Button
                key={tab.key}
                type="button"
                size="sm"
                variant={active ? "default" : "ghost"}
                onClick={() => setApprovalFilter(tab.key)}
                className="h-8 gap-1.5"
              >
                <span>{tab.label}</span>
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-xs",
                    active
                      ? "bg-primary-foreground/20 text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  {statusCounts[tab.key]}
                </span>
              </Button>
            )
          })}
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by title, subject, location..."
            aria-label="Filter your tuitions"
            className="pl-8"
          />
        </div>
      </div>

      {isLoading || isSessionPending ? (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="divide-y divide-border">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="flex items-center gap-4 px-5 py-4">
                <div className="h-11 w-16 shrink-0 animate-pulse rounded-lg bg-muted" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-56 animate-pulse rounded bg-muted" />
                  <div className="h-3 w-32 animate-pulse rounded bg-muted" />
                </div>
                <div className="h-6 w-20 animate-pulse rounded-full bg-muted" />
                <div className="h-6 w-20 animate-pulse rounded-full bg-muted" />
              </div>
            ))}
          </div>
        </div>
      ) : loadError ? (
        <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-destructive/40 bg-destructive/5 px-6 py-14 text-center">
          <AlertCircle className="size-8 text-destructive" />
          <div className="max-w-md space-y-1">
            <p className="font-semibold text-foreground">
              Could not load your tuitions
            </p>
            <p className="text-sm text-muted-foreground">{loadError}</p>
          </div>
          <Button variant="outline" size="sm" onClick={handleRefresh}>
            <RefreshCw className="size-4" />
            Try Again
          </Button>
        </div>
      ) : filteredTuitions.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-14 text-center">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <BookOpen className="size-6" />
          </div>
          <div className="max-w-md space-y-1">
            <p className="font-semibold text-foreground">
              {tuitions.length === 0
                ? "You haven't posted any tuitions yet"
                : "No matching tuitions found"}
            </p>
            <p className="text-sm text-muted-foreground">
              {tuitions.length === 0
                ? "Create your first tuition listing to start receiving student applications."
                : "Try clearing your search query or switching the approval status filter."}
            </p>
          </div>
          {tuitions.length === 0 ? (
            <Button
              size="sm"
              nativeButton={false}
              render={<Link href="/dashboard/tutor/post-tuition" />}
            >
              <PlusCircle className="size-4" />
              Post Your First Tuition
            </Button>
          ) : (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setApprovalFilter("all")
                setSearchQuery("")
              }}
            >
              Reset Filters
            </Button>
          )}
        </div>
      ) : (
        <>
          <div className="space-y-3 lg:hidden">
            {filteredTuitions.map((tuition, index) => {
              const approvalKey = tuition.approvalStatus ?? "pending"
              const approvalBadge = APPROVAL_BADGE_CONFIG[approvalKey]
              const active = isTuitionActive(tuition)
              const fee = tuition.monthlyFee ?? tuition.salary
              const isToggling = togglingId === tuition.id
              const isDeleting = deletingId === tuition.id
              const isConfirmingDelete = confirmDeleteId === tuition.id
              const isOnline = tuition.mode === "Online"
              const rawClassLevel = tuition.classLevel ?? ""
              const levelLabel = /^class\b/i.test(rawClassLevel)
                ? rawClassLevel
                : `Class ${rawClassLevel}`

              return (
                <article
                  key={tuition.id || tuition._id || index}
                  className="space-y-3 rounded-2xl border border-border bg-card p-4 shadow-sm"
                >
                  <div className="flex items-start gap-3">
                    <div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg border border-border bg-muted/40">
                      {tuition.bannerImage &&
                        isValidHttpUrl(tuition.bannerImage) ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={tuition.bannerImage}
                          alt={tuition.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                          <ImageIcon className="size-4" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-sm font-semibold text-foreground">
                        {tuition.title}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-muted-foreground">
                        {isOnline ? (
                          <Globe className="size-3 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <MapPin className="size-3 shrink-0 text-amber-600 dark:text-amber-400" />
                        )}
                        <span className="truncate">
                          {tuition.location || tuition.mode}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge
                        variant="outline"
                        className="border-emerald-500/25 bg-emerald-500/10 text-xs font-medium text-emerald-700 dark:text-emerald-300"
                      >
                        {tuition.subject}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {levelLabel}
                      </span>
                    </div>
                    <span className="font-mono text-sm font-semibold text-foreground tabular-nums">
                      {typeof fee === "number"
                        ? `৳${fee.toLocaleString()}`
                        : "Negotiable"}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
                          approvalBadge.className
                        )}
                      >
                        <span
                          className={cn(
                            "size-1.5 rounded-full",
                            approvalBadge.dotClassName
                          )}
                        />
                        {approvalBadge.label}
                      </span>

                      <button
                        type="button"
                        disabled={isToggling || isDeleting}
                        onClick={() => handleToggleActive(tuition)}
                        className={cn(
                          "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50",
                          active
                            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300"
                            : "border-border bg-muted/60 text-muted-foreground hover:bg-muted"
                        )}
                      >
                        {isToggling ? (
                          <Loader2 className="size-3 animate-spin" />
                        ) : (
                          <Power className="size-3" />
                        )}
                        {active ? "Active" : "Closed"}
                      </button>
                    </div>

                    {isConfirmingDelete ? (
                      <div className="flex items-center gap-1.5">
                        <Button
                          type="button"
                          size="xs"
                          variant="destructive"
                          disabled={isDeleting}
                          onClick={() => handleDelete(tuition.id)}
                        >
                          {isDeleting ? (
                            <Loader2 className="size-3 animate-spin" />
                          ) : (
                            "Confirm"
                          )}
                        </Button>
                        <Button
                          type="button"
                          size="xs"
                          variant="ghost"
                          disabled={isDeleting}
                          onClick={() => setConfirmDeleteId(null)}
                        >
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1">
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="ghost"
                          aria-label={`View ${tuition.title}`}
                          onClick={() => setViewingTuition(tuition)}
                        >
                          <Eye className="size-4 text-muted-foreground" />
                        </Button>
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="ghost"
                          aria-label={`Edit ${tuition.title}`}
                          disabled={isDeleting}
                          onClick={() => openEditDrawer(tuition)}
                        >
                          <SquarePen className="size-4 text-muted-foreground" />
                        </Button>
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="ghost"
                          aria-label={`Delete ${tuition.title}`}
                          disabled={isToggling || isDeleting}
                          onClick={() => setConfirmDeleteId(tuition.id)}
                          className="hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Trash2 className="size-4 text-muted-foreground" />
                        </Button>
                      </div>
                    )}
                  </div>
                </article>
              )
            })}
          </div>

          <div className="hidden overflow-hidden rounded-2xl border border-border bg-card shadow-sm lg:block">
            <div className="overflow-x-auto">
              <table className="w-full table-fixed border-collapse text-left">
                <thead>
                  <tr className="border-b border-border bg-muted/40 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                    <th className="w-auto py-3.5 pr-3 pl-4 xl:pl-5">Tuition</th>
                    <th className="w-28 px-2.5 py-3.5 xl:w-36 xl:px-3.5">
                      Subject &amp; Level
                    </th>
                    <th className="w-22 px-2.5 py-3.5 xl:w-28 xl:px-3.5">
                      Monthly Fee
                    </th>
                    <th className="w-26 px-2.5 py-3.5 xl:w-32 xl:px-3.5">
                      Approval Status
                    </th>
                    <th className="w-24 px-2.5 py-3.5 xl:w-28 xl:px-3.5">
                      Active Status
                    </th>
                    <th className="w-28 py-3.5 pr-4 pl-2 text-right xl:w-32 xl:pr-5">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-sm">
                  {filteredTuitions.map((tuition, index) => {
                    const approvalKey = tuition.approvalStatus ?? "pending"
                    const approvalBadge = APPROVAL_BADGE_CONFIG[approvalKey]
                    const active = isTuitionActive(tuition)
                    const fee = tuition.monthlyFee ?? tuition.salary
                    const isToggling = togglingId === tuition.id
                    const isDeleting = deletingId === tuition.id
                    const isConfirmingDelete = confirmDeleteId === tuition.id
                    const isOnline = tuition.mode === "Online"
                    const rawClassLevel = tuition.classLevel ?? ""
                    const levelLabel = /^class\b/i.test(rawClassLevel)
                      ? rawClassLevel
                      : `Class ${rawClassLevel}`

                    return (
                      <tr
                        key={tuition.id || tuition._id || index}
                        className="transition-colors hover:bg-muted/30"
                      >
                        <td className="py-3.5 pr-3 pl-4 xl:pl-5">
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="h-10 w-14 shrink-0 overflow-hidden rounded-lg border border-border bg-muted/40">
                              {tuition.bannerImage &&
                                isValidHttpUrl(tuition.bannerImage) ? (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img
                                  src={tuition.bannerImage}
                                  alt={tuition.title}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                                  <ImageIcon className="size-4" />
                                </div>
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate font-semibold text-foreground">
                                {tuition.title}
                              </p>
                              <p className="mt-0.5 flex min-w-0 items-center gap-1 text-xs text-muted-foreground">
                                {isOnline ? (
                                  <Globe className="size-3 shrink-0 text-emerald-600 dark:text-emerald-400" />
                                ) : (
                                  <MapPin className="size-3 shrink-0 text-amber-600 dark:text-amber-400" />
                                )}
                                <span className="truncate">
                                  {tuition.location || tuition.mode}
                                </span>
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-2.5 py-3.5 xl:px-3.5">
                          <div className="flex min-w-0 flex-col items-start gap-1">
                            <Badge
                              variant="outline"
                              className="max-w-full border-emerald-500/25 bg-emerald-500/10 text-xs font-medium text-emerald-700 dark:text-emerald-300"
                            >
                              <span className="truncate">
                                {tuition.subject}
                              </span>
                            </Badge>
                            <span className="max-w-full truncate text-xs text-muted-foreground">
                              {levelLabel}
                            </span>
                          </div>
                        </td>

                        <td className="px-2.5 py-3.5 font-mono text-sm font-semibold whitespace-nowrap text-foreground tabular-nums xl:px-3.5">
                          {typeof fee === "number"
                            ? `৳${fee.toLocaleString()}`
                            : "Negotiable"}
                        </td>

                        <td className="px-2.5 py-3.5 whitespace-nowrap xl:px-3.5">
                          <span
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium",
                              approvalBadge.className
                            )}
                          >
                            <span
                              className={cn(
                                "size-1.5 rounded-full",
                                approvalBadge.dotClassName
                              )}
                            />
                            {approvalBadge.label}
                          </span>
                        </td>

                        <td className="px-2.5 py-3.5 whitespace-nowrap xl:px-3.5">
                          <button
                            type="button"
                            disabled={isToggling || isDeleting}
                            onClick={() => handleToggleActive(tuition)}
                            title={
                              active
                                ? "Click to mark Closed"
                                : "Click to mark Active"
                            }
                            className={cn(
                              "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2 py-1 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50",
                              active
                                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300"
                                : "border-border bg-muted/60 text-muted-foreground hover:bg-muted"
                            )}
                          >
                            {isToggling ? (
                              <Loader2 className="size-3 animate-spin" />
                            ) : (
                              <Power className="size-3" />
                            )}
                            {active ? "Active" : "Closed"}
                          </button>
                        </td>

                        <td className="py-3.5 pr-4 pl-2 text-right whitespace-nowrap xl:pr-5">
                          {isConfirmingDelete ? (
                            <div className="inline-flex items-center justify-end gap-1">
                              <Button
                                type="button"
                                size="xs"
                                variant="destructive"
                                disabled={isDeleting}
                                onClick={() => handleDelete(tuition.id)}
                              >
                                {isDeleting ? (
                                  <Loader2 className="size-3 animate-spin" />
                                ) : (
                                  "Confirm"
                                )}
                              </Button>
                              <Button
                                type="button"
                                size="xs"
                                variant="ghost"
                                disabled={isDeleting}
                                onClick={() => setConfirmDeleteId(null)}
                              >
                                Cancel
                              </Button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center justify-end gap-0.5">
                              <Button
                                type="button"
                                size="icon-sm"
                                variant="ghost"
                                aria-label={`View ${tuition.title}`}
                                onClick={() => setViewingTuition(tuition)}
                              >
                                <Eye className="size-4 text-muted-foreground" />
                              </Button>
                              <Button
                                type="button"
                                size="icon-sm"
                                variant="ghost"
                                aria-label={`Edit ${tuition.title}`}
                                disabled={isDeleting}
                                onClick={() => openEditDrawer(tuition)}
                              >
                                <SquarePen className="size-4 text-muted-foreground" />
                              </Button>
                              <Button
                                type="button"
                                size="icon-sm"
                                variant="ghost"
                                aria-label={`Delete ${tuition.title}`}
                                disabled={isToggling || isDeleting}
                                onClick={() => setConfirmDeleteId(tuition.id)}
                                className="hover:bg-destructive/10 hover:text-destructive"
                              >
                                <Trash2 className="size-4 text-muted-foreground" />
                              </Button>
                            </div>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      <Sheet
        open={viewingTuition !== null}
        onOpenChange={(open) => {
          if (!open) setViewingTuition(null)
        }}
      >
        <SheetContent
          side="right"
          className="w-full overflow-y-auto sm:max-w-md"
        >
          {viewingTuition && (
            <>
              <SheetHeader className="border-b border-border pb-4 text-left">
                <div className="flex flex-wrap items-center gap-1.5 pr-8">
                  <Badge
                    variant="outline"
                    className={cn(
                      "gap-1.5",
                      APPROVAL_BADGE_CONFIG[
                        viewingTuition.approvalStatus ?? "pending"
                      ].className
                    )}
                  >
                    <span
                      className={cn(
                        "size-1.5 rounded-full",
                        APPROVAL_BADGE_CONFIG[
                          viewingTuition.approvalStatus ?? "pending"
                        ].dotClassName
                      )}
                    />
                    {
                      APPROVAL_BADGE_CONFIG[
                        viewingTuition.approvalStatus ?? "pending"
                      ].label
                    }
                  </Badge>
                  <Badge variant="outline">
                    {isTuitionActive(viewingTuition) ? "Active" : "Closed"}
                  </Badge>
                  <Badge variant="outline">{viewingTuition.mode}</Badge>
                </div>
                <SheetTitle className="mt-2 text-lg font-bold">
                  {viewingTuition.title}
                </SheetTitle>
                <SheetDescription>
                  {viewingTuition.subject} · {viewingTuition.classLevel}
                </SheetDescription>
              </SheetHeader>

              <div className="space-y-4 p-4">
                {viewingTuition.bannerImage &&
                  isValidHttpUrl(viewingTuition.bannerImage) && (
                    <div className="overflow-hidden rounded-xl border border-border">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={viewingTuition.bannerImage}
                        alt={viewingTuition.title}
                        className="max-h-44 w-full object-cover"
                      />
                    </div>
                  )}

                <div className="rounded-xl border border-primary/20 bg-primary/5 p-3.5">
                  <p className="text-xs text-muted-foreground">Monthly Fee</p>
                  <p className="mt-0.5 font-mono text-xl font-bold text-primary">
                    {typeof (
                      viewingTuition.monthlyFee ?? viewingTuition.salary
                    ) === "number"
                      ? `৳${(
                        viewingTuition.monthlyFee ?? viewingTuition.salary
                      )?.toLocaleString()}/mo`
                      : "Negotiable"}
                  </p>
                </div>

                <div className="space-y-2.5 rounded-xl border border-border bg-muted/30 p-3.5 text-sm">
                  {viewingTuition.location && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <MapPin className="size-4 shrink-0 text-primary" />
                      <span>{viewingTuition.location}</span>
                    </div>
                  )}
                  {typeof viewingTuition.daysPerWeek === "number" && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <CalendarDays className="size-4 shrink-0 text-primary" />
                      <span>{viewingTuition.daysPerWeek} days/week</span>
                    </div>
                  )}
                </div>

                {viewingTuition.description && (
                  <div className="space-y-1.5">
                    <h3 className="text-sm font-semibold text-foreground">
                      Description
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {viewingTuition.description}
                    </p>
                  </div>
                )}

                <div className="flex items-center gap-2 border-t border-border pt-4">
                  <Button
                    type="button"
                    className="flex-1"
                    onClick={() => {
                      const target = viewingTuition
                      setViewingTuition(null)
                      openEditDrawer(target)
                    }}
                  >
                    <SquarePen className="size-4" />
                    Edit Tuition
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setViewingTuition(null)}
                  >
                    Close
                  </Button>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      <Sheet
        open={editingTuition !== null}
        onOpenChange={(open) => {
          if (!open && !isSavingEdit) {
            setEditingTuition(null)
            setEditValues(null)
            setEditErrors({})
          }
        }}
      >
        <SheetContent
          side="right"
          className="w-full overflow-y-auto sm:max-w-lg"
        >
          {editingTuition && editValues && (
            <>
              <SheetHeader className="border-b border-border pb-4 text-left">
                <SheetTitle>Edit Tuition Details</SheetTitle>
                <SheetDescription>
                  Update the fields below and save your changes.
                </SheetDescription>
              </SheetHeader>

              <form
                onSubmit={handleSaveEdit}
                noValidate
                className="space-y-4 p-4"
              >
                <div className="space-y-1.5">
                  <Label htmlFor="edit-title">Tuition Title</Label>
                  <Input
                    id="edit-title"
                    value={editValues.title}
                    onChange={(e) => updateEditField("title", e.target.value)}
                    aria-invalid={Boolean(editErrors.title)}
                  />
                  {editErrors.title && (
                    <p className="text-xs text-destructive">
                      {editErrors.title}
                    </p>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="edit-subject">Subject</Label>
                    <Input
                      id="edit-subject"
                      value={editValues.subject}
                      onChange={(e) =>
                        updateEditField("subject", e.target.value)
                      }
                      aria-invalid={Boolean(editErrors.subject)}
                    />
                    {editErrors.subject && (
                      <p className="text-xs text-destructive">
                        {editErrors.subject}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="edit-classLevel">Class Level</Label>
                    <Input
                      id="edit-classLevel"
                      value={editValues.classLevel}
                      onChange={(e) =>
                        updateEditField("classLevel", e.target.value)
                      }
                      aria-invalid={Boolean(editErrors.classLevel)}
                    />
                    {editErrors.classLevel && (
                      <p className="text-xs text-destructive">
                        {editErrors.classLevel}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="edit-mode">Mode</Label>
                    <select
                      id="edit-mode"
                      value={editValues.mode}
                      onChange={(e) =>
                        updateEditField("mode", e.target.value as TuitionMode)
                      }
                      aria-invalid={Boolean(editErrors.mode)}
                      className={cn(controlClassName, "h-8 bg-background")}
                    >
                      {TUITION_MODES.map((mode) => (
                        <option key={mode} value={mode}>
                          {mode}
                        </option>
                      ))}
                    </select>
                    {editErrors.mode && (
                      <p className="text-xs text-destructive">
                        {editErrors.mode}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="edit-location">Location</Label>
                    <Input
                      id="edit-location"
                      value={editValues.location}
                      onChange={(e) =>
                        updateEditField("location", e.target.value)
                      }
                      aria-invalid={Boolean(editErrors.location)}
                    />
                    {editErrors.location && (
                      <p className="text-xs text-destructive">
                        {editErrors.location}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="edit-monthlyFee">Monthly Fee (BDT)</Label>
                    <Input
                      id="edit-monthlyFee"
                      type="number"
                      min={1}
                      value={editValues.monthlyFee}
                      onChange={(e) =>
                        updateEditField("monthlyFee", e.target.value)
                      }
                      aria-invalid={Boolean(editErrors.monthlyFee)}
                    />
                    {editErrors.monthlyFee && (
                      <p className="text-xs text-destructive">
                        {editErrors.monthlyFee}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="edit-daysPerWeek">Days / Week</Label>
                    <Input
                      id="edit-daysPerWeek"
                      type="number"
                      min={1}
                      max={7}
                      value={editValues.daysPerWeek}
                      onChange={(e) =>
                        updateEditField("daysPerWeek", e.target.value)
                      }
                      aria-invalid={Boolean(editErrors.daysPerWeek)}
                    />
                    {editErrors.daysPerWeek && (
                      <p className="text-xs text-destructive">
                        {editErrors.daysPerWeek}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="edit-bannerImage">Banner Image URL</Label>
                  <Input
                    id="edit-bannerImage"
                    type="url"
                    value={editValues.bannerImage}
                    onChange={(e) =>
                      updateEditField("bannerImage", e.target.value)
                    }
                    aria-invalid={Boolean(editErrors.bannerImage)}
                  />
                  {editErrors.bannerImage && (
                    <p className="text-xs text-destructive">
                      {editErrors.bannerImage}
                    </p>
                  )}
                  {isValidHttpUrl(editValues.bannerImage.trim()) && (
                    <div className="mt-2 overflow-hidden rounded-lg border border-border bg-muted/30">
                      <div className="flex items-center gap-1.5 border-b border-border px-2.5 py-1 text-xs text-muted-foreground">
                        <ImageIcon className="size-3.5" />
                        Banner Preview
                      </div>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={editValues.bannerImage.trim()}
                        alt="Banner preview"
                        className="max-h-36 w-full object-cover"
                      />
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="edit-description">Description</Label>
                  <textarea
                    id="edit-description"
                    rows={4}
                    value={editValues.description}
                    onChange={(e) =>
                      updateEditField("description", e.target.value)
                    }
                    aria-invalid={Boolean(editErrors.description)}
                    className={cn(controlClassName, "min-h-24 resize-y")}
                  />
                  {editErrors.description && (
                    <p className="text-xs text-destructive">
                      {editErrors.description}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-end gap-2.5 border-t border-border pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isSavingEdit}
                    onClick={() => {
                      setEditingTuition(null)
                      setEditValues(null)
                      setEditErrors({})
                    }}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isSavingEdit}>
                    {isSavingEdit ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      "Save Changes"
                    )}
                  </Button>
                </div>
              </form>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}
