"use client"

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react"
import Link from "next/link"
import { toast } from "sonner"
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  CalendarDays,
  CheckCircle2,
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
import { deleteTuition, updateTuition } from "@/lib/actions/tuitions"
import { getTuitions } from "@/lib/api/tuitions"
import { authClient } from "@/lib/auth-client"
import type { TuitionItem, TuitionMode } from "@/lib/tuitions"
import { cn } from "@/lib/utils"

interface TutorTuition extends TuitionItem {
  _id?: string
  daysPerWeek?: number
  bannerImage?: string
  activeStatus?: "active" | "closed" | boolean
}

type ApprovalStatus = "pending" | "approved" | "rejected"
type ApprovalFilter = "all" | ApprovalStatus

interface EditValues {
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

const MODES: TuitionMode[] = [
  "Online",
  "Offline",
  "Home Tuition",
  "Group Batch",
]

const APPROVAL_STYLES: Record<
  ApprovalStatus,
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

const FILTER_TABS: ApprovalFilter[] = ["all", "approved", "pending", "rejected"]

const EDIT_GRID_FIELDS: {
  key: keyof EditValues
  label: string
  type?: string
  min?: number
  max?: number
}[] = [
  { key: "subject", label: "Subject" },
  { key: "classLevel", label: "Class Level" },
  { key: "location", label: "Location" },
  { key: "monthlyFee", label: "Monthly Fee (BDT)", type: "number", min: 1 },
  { key: "daysPerWeek", label: "Days / Week", type: "number", min: 1, max: 7 },
]

const isHttpUrl = (v = "") => /^https?:\/\/.+/i.test(v.trim())

const MAX_IMAGE_BYTES = 5 * 1024 * 1024 // 5 MB
const isActive = (t: TutorTuition) => {
  if (typeof t.activeStatus === "string") {
    return t.activeStatus.toLowerCase() === "active"
  }
  if (typeof t.activeStatus === "boolean") return t.activeStatus
  if (typeof t.isActive === "boolean") return t.isActive
  if (typeof t.status === "string") return t.status.toLowerCase() === "active"
  return false
}
const formatFee = (t: TutorTuition, suffix = "") => {
  const fee = t.monthlyFee ?? t.salary
  return typeof fee === "number"
    ? `৳${fee.toLocaleString()}${suffix}`
    : "Negotiable"
}
const formatLevel = (level = "") =>
  /^class\b/i.test(level) ? level : `Class ${level}`

function normalizeTuition(
  item: Partial<TutorTuition>,
  index: number
): TutorTuition {
  const oid =
    item._id && typeof item._id === "object" && "$oid" in item._id
      ? (item._id as { $oid?: string }).$oid
      : undefined
  const id =
    (typeof item._id === "string" && item._id.trim()) ||
    oid ||
    (typeof item.id === "string" && item.id.trim()) ||
    `tuition-${index}`

  return {
    ...(item as TutorTuition),
    id,
    title: item.title ?? "",
    subject: item.subject ?? "",
    classLevel: item.classLevel ?? "",
    mode: item.mode ?? "Home Tuition",
  }
}

function toEditValues(t: TutorTuition): EditValues {
  const fee = t.monthlyFee ?? t.salary
  return {
    title: t.title ?? "",
    subject: t.subject ?? "",
    classLevel: t.classLevel ?? "",
    mode: t.mode ?? "Home Tuition",
    location: t.location ?? "",
    monthlyFee: fee !== undefined ? String(fee) : "",
    daysPerWeek: t.daysPerWeek !== undefined ? String(t.daysPerWeek) : "",
    description: t.description ?? "",
    bannerImage: t.bannerImage ?? "",
  }
}

function validateEdit(v: EditValues) {
  const errors: Partial<Record<keyof EditValues, string>> = {}
  if (v.title.trim().length < 5)
    errors.title = "Title must be at least 5 characters."
  if (!v.subject.trim()) errors.subject = "Subject is required."
  if (!v.classLevel.trim()) errors.classLevel = "Class level is required."
  if (v.mode !== "Online" && !v.location.trim())
    errors.location = "Location is required for in-person tuitions."
  if (!v.monthlyFee.trim() || Number(v.monthlyFee) <= 0)
    errors.monthlyFee = "Enter a valid monthly fee greater than 0."
  const days = Number(v.daysPerWeek)
  if (!v.daysPerWeek.trim() || !Number.isInteger(days) || days < 1 || days > 7)
    errors.daysPerWeek = "Days per week must be 1 to 7."
  if (v.description.trim().length < 20)
    errors.description = "Description must be at least 20 characters."
  if (!isHttpUrl(v.bannerImage))
    errors.bannerImage = "Banner image is required — upload an image."
  return errors
}

function ApprovalPill({ status }: { status?: ApprovalStatus }) {
  const style = APPROVAL_STYLES[status ?? "pending"]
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

function BannerThumb({
  src,
  alt,
  className,
}: {
  src?: string
  alt: string
  className?: string
}) {
  return (
    <div
      className={cn(
        "shrink-0 overflow-hidden rounded-lg border border-border bg-muted/40",
        className
      )}
    >
      {isHttpUrl(src) ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img src={src} alt={alt} className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-muted-foreground">
          <ImageIcon className="size-4" />
        </div>
      )}
    </div>
  )
}

export default function MyTuitionsPage() {
  const { data: session, isPending: isSessionPending } = authClient.useSession()
  const tutorId = session?.user?.id
  const tutorEmail = session?.user?.email

  const [tuitions, setTuitions] = useState<TutorTuition[]>([])
  const [fetchedKey, setFetchedKey] = useState<string | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [reloadTick, setReloadTick] = useState(0)
  const [banner, setBanner] = useState<{
    type: "success" | "error"
    text: string
  } | null>(null)

  const [filter, setFilter] = useState<ApprovalFilter>("all")
  const [search, setSearch] = useState("")
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const [viewing, setViewing] = useState<TutorTuition | null>(null)
  const [editing, setEditing] = useState<TutorTuition | null>(null)
  const [savingEdit, setSavingEdit] = useState(false)
  const [editValues, setEditValues] = useState<EditValues | null>(null)
  const [editErrors, setEditErrors] = useState<
    Partial<Record<keyof EditValues, string>>
  >({})
  const [editBannerFileName, setEditBannerFileName] = useState<string | null>(
    null
  )
  const [isUploadingBanner, setIsUploadingBanner] = useState(false)
  const editBannerInputRef = useRef<HTMLInputElement>(null)

  const fetchKey =
    !isSessionPending && (tutorId || tutorEmail)
      ? `${tutorId ?? ""}:${tutorEmail ?? ""}:${reloadTick}`
      : null
  const isLoading = fetchKey !== null && fetchedKey !== fetchKey

  const refresh = () => {
    setLoadError(null)
    setReloadTick((n) => n + 1)
  }

  useEffect(() => {
    if (!fetchKey) return
    let cancelled = false
    if (!tutorEmail) return

    getTuitions(`tutorEmail=${encodeURIComponent(tutorEmail)}`)
      .then((data) => {
        const raw = Array.isArray(data)
          ? data
          : (data?.tuitions ?? data?.data ?? null)
        if (!raw)
          throw new Error(
            data?.message || data?.error || "Failed to fetch tuitions."
          )
        if (!cancelled) {
          setTuitions(raw.map(normalizeTuition))
          setLoadError(null)
          setFetchedKey(fetchKey)
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setLoadError(
            error instanceof Error ? error.message : "Failed to fetch tuitions."
          )
          setFetchedKey(fetchKey)
        }
      })

    return () => {
      cancelled = true
    }
  }, [fetchKey])

  const counts = useMemo(() => {
    const result = {
      all: tuitions.length,
      pending: 0,
      approved: 0,
      rejected: 0,
    }
    for (const item of tuitions) result[item.approvalStatus ?? "pending"] += 1
    return result
  }, [tuitions])

  const visibleTuitions = useMemo(() => {
    const q = search.trim().toLowerCase()
    return tuitions.filter((item) => {
      const matchesTab =
        filter === "all" || (item.approvalStatus ?? "pending") === filter
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q) ||
        (item.location ?? "").toLowerCase().includes(q)
      return matchesTab && matchesQuery
    })
  }, [filter, search, tuitions])

  function openEdit(tuition: TutorTuition) {
    setEditing(tuition)
    setEditValues(toEditValues(tuition))
    setEditErrors({})
    setBanner(null)
    setEditBannerFileName(null)
  }

  function updateField<K extends keyof EditValues>(
    field: K,
    value: EditValues[K]
  ) {
    setEditValues((prev) => (prev ? { ...prev, [field]: value } : prev))
    if (editErrors[field])
      setEditErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  /**
   * Banner image picked in the edit dialog: validates the file, uploads it
   * to ImgBB and stores the returned URL in `editValues.bannerImage`.
   */
  async function handleEditBannerChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const input = event.target
    const file = input.files?.[0]
    if (!file) return

    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file (PNG, JPG or WebP).")
      input.value = ""
      return
    }
    if (file.size > MAX_IMAGE_BYTES) {
      toast.error("Image must be 5 MB or smaller.")
      input.value = ""
      return
    }

    setIsUploadingBanner(true)
    try {
      const formData = new FormData()
      formData.append("image", file)
      const imgbbAPI = `https://api.imgbb.com/1/upload?key=${process.env.NEXT_PUBLIC_IMGBB_API_KEY}`

      const res = await fetch(imgbbAPI, { method: "POST", body: formData })
      const result = await res.json().catch(() => null)

      if (!res.ok || result?.error || !result?.data?.url) {
        toast.error(result?.error?.message || "Image upload failed. Try again.")
        input.value = ""
        return
      }

      updateField("bannerImage", result.data.url)
      setEditBannerFileName(file.name)
    } catch {
      toast.error("Image upload failed. Check your connection and try again.")
      input.value = ""
    } finally {
      setIsUploadingBanner(false)
    }
  }

  function clearEditBanner() {
    updateField("bannerImage", "")
    setEditBannerFileName(null)
    if (editBannerInputRef.current) editBannerInputRef.current.value = ""
  }

  async function handleSaveEdit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!editing || !editValues) return
    const errors = validateEdit(editValues)
    if (Object.keys(errors).length > 0) {
      setEditErrors(errors)
      return
    }
    const updated = {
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

    // Keep the dialog open while saving so failures keep the user's input
    setSavingEdit(true)
    setBanner(null)

    try {
      await updateTuition(editing.id, updated)
      setTuitions((prev) =>
        prev.map((t) => (t.id === editing.id ? { ...t, ...updated } : t))
      )
      setEditing(null)
      setEditValues(null)
      setBanner({
        type: "success",
        text: "Tuition details updated successfully.",
      })
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to update tuition."
      setBanner({ type: "error", text: message })
      toast.error(message)
    } finally {
      setSavingEdit(false)
    }
  }

  async function handleToggleActive(tuition: TutorTuition) {
    const nextStatus: "active" | "closed" = isActive(tuition)
      ? "closed"
      : "active"
    const updates = {
      activeStatus: nextStatus,
      status: nextStatus,
      isActive: nextStatus === "active",
    }

    // Optimistic toggle — flip immediately, roll back if the PATCH fails
    const previous = tuitions
    setTuitions((prev) =>
      prev.map((t) =>
        t.id === tuition.id
          ? {
              ...t,
              ...updates,
            }
          : t
      )
    )
    setBanner(null)

    try {
      await updateTuition(tuition.id, updates)
      setBanner({
        type: "success",
        text: `Tuition marked as ${nextStatus === "active" ? "Active" : "Closed"}.`,
      })
    } catch (error) {
      setTuitions(previous)
      const message =
        error instanceof Error ? error.message : "Failed to update status."
      setBanner({ type: "error", text: message })
      toast.error(message)
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id)
    setBanner(null)
    try {
      await deleteTuition(id)
      setTuitions((prev) =>
        prev.filter((item) => item.id !== id && item._id !== id)
      )
      setConfirmDeleteId(null)
      toast.success("Tuition post deleted.")
    } catch (error) {
      setConfirmDeleteId(null)
      const message =
        error instanceof Error ? error.message : "Failed to delete tuition."
      setBanner({
        type: "error",
        text: message,
      })
      toast.error(message)
    } finally {
      setDeletingId(null)
    }
  }

  function renderActions(tuition: TutorTuition) {
    const isDeleting = deletingId === tuition.id
    if (confirmDeleteId === tuition.id) {
      return (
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
      )
    }
    return (
      <div className="inline-flex items-center justify-end gap-0.5">
        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          aria-label={`View ${tuition.title}`}
          onClick={() => setViewing(tuition)}
        >
          <Eye className="size-4 text-muted-foreground" />
        </Button>
        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          aria-label={`Edit ${tuition.title}`}
          disabled={isDeleting}
          onClick={() => openEdit(tuition)}
        >
          <SquarePen className="size-4 text-muted-foreground" />
        </Button>
        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          aria-label={`Delete ${tuition.title}`}
          disabled={isDeleting}
          onClick={() => setConfirmDeleteId(tuition.id)}
          className="hover:bg-destructive/10 hover:text-destructive"
        >
          <Trash2 className="size-4 text-muted-foreground" />
        </Button>
      </div>
    )
  }

  function renderActiveButton(tuition: TutorTuition) {
    const active = isActive(tuition)
    return (
      <button
        type="button"
        disabled={deletingId === tuition.id}
        onClick={() => handleToggleActive(tuition)}
        title={active ? "Click to mark Closed" : "Click to mark Active"}
        className={cn(
          "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium transition-colors disabled:opacity-50",
          active
            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300"
            : "border-border bg-muted/60 text-muted-foreground hover:bg-muted"
        )}
      >
        <Power className="size-3" />
        {active ? "Active" : "Closed"}
      </button>
    )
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
            onClick={refresh}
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

      {banner && (
        <div
          role={banner.type === "error" ? "alert" : "status"}
          className={cn(
            "flex items-start gap-2.5 rounded-xl border p-3.5 text-sm",
            banner.type === "error"
              ? "border-destructive/40 bg-destructive/10 text-destructive"
              : "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
          )}
        >
          {banner.type === "error" ? (
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
          ) : (
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
          )}
          <span>{banner.text}</span>
        </div>
      )}

      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-card p-4 lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-1.5">
          {FILTER_TABS.map((tab) => {
            const active = filter === tab
            return (
              <Button
                key={tab}
                type="button"
                size="sm"
                variant={active ? "default" : "ghost"}
                onClick={() => setFilter(tab)}
                className="h-8 gap-1.5 capitalize"
              >
                <span>{tab}</span>
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-xs",
                    active
                      ? "bg-primary-foreground/20 text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  {counts[tab]}
                </span>
              </Button>
            )
          })}
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by title, subject, location..."
            aria-label="Filter your tuitions"
            className="pl-8"
          />
        </div>
      </div>

      {isLoading || isSessionPending ? (
        <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 px-5 py-4">
              <div className="h-11 w-16 shrink-0 animate-pulse rounded-lg bg-muted" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-56 animate-pulse rounded bg-muted" />
                <div className="h-3 w-32 animate-pulse rounded bg-muted" />
              </div>
              <div className="h-6 w-20 animate-pulse rounded-full bg-muted" />
            </div>
          ))}
        </div>
      ) : loadError ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-destructive/40 bg-destructive/5 px-6 py-14 text-center">
          <AlertCircle className="size-8 text-destructive" />
          <p className="font-semibold">Could not load your tuitions</p>
          <p className="max-w-md text-sm text-muted-foreground">{loadError}</p>
          <Button variant="outline" size="sm" onClick={refresh}>
            <RefreshCw className="size-4" />
            Try Again
          </Button>
        </div>
      ) : visibleTuitions.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-14 text-center">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <BookOpen className="size-6" />
          </div>
          <p className="font-semibold">
            {tuitions.length === 0
              ? "You haven't posted any tuitions yet"
              : "No matching tuitions found"}
          </p>
          <p className="max-w-md text-sm text-muted-foreground">
            {tuitions.length === 0
              ? "Create your first tuition listing to start receiving student applications."
              : "Try clearing your search query or switching the approval status filter."}
          </p>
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
                setFilter("all")
                setSearch("")
              }}
            >
              Reset Filters
            </Button>
          )}
        </div>
      ) : (
        <>
          <div className="space-y-3 lg:hidden">
            {visibleTuitions.map((tuition, index) => (
              <article
                key={tuition.id || tuition._id || index}
                className="space-y-3 rounded-2xl border border-border bg-card p-4 shadow-sm"
              >
                <div className="flex items-start gap-3">
                  <BannerThumb
                    src={tuition.bannerImage}
                    alt={tuition.title}
                    className="h-12 w-16"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-sm font-semibold">
                      {tuition.title}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-muted-foreground">
                      {tuition.mode === "Online" ? (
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
                      {formatLevel(tuition.classLevel)}
                    </span>
                  </div>
                  <span className="font-mono text-sm font-semibold tabular-nums">
                    {formatFee(tuition)}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <ApprovalPill status={tuition.approvalStatus} />
                    {renderActiveButton(tuition)}
                  </div>
                  {renderActions(tuition)}
                </div>
              </article>
            ))}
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
                    <th className="w-32 py-3.5 pr-4 pl-2 text-right xl:w-36 xl:pr-5">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-sm">
                  {visibleTuitions.map((tuition, index) => (
                    <tr
                      key={tuition.id || tuition._id || index}
                      className="transition-colors hover:bg-muted/30"
                    >
                      <td className="py-3.5 pr-3 pl-4 xl:pl-5">
                        <div className="flex min-w-0 items-center gap-3">
                          <BannerThumb
                            src={tuition.bannerImage}
                            alt={tuition.title}
                            className="h-10 w-14"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-semibold">
                              {tuition.title}
                            </p>
                            <p className="mt-0.5 flex min-w-0 items-center gap-1 text-xs text-muted-foreground">
                              {tuition.mode === "Online" ? (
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
                            <span className="truncate">{tuition.subject}</span>
                          </Badge>
                          <span className="max-w-full truncate text-xs text-muted-foreground">
                            {formatLevel(tuition.classLevel)}
                          </span>
                        </div>
                      </td>

                      <td className="px-2.5 py-3.5 font-mono text-sm font-semibold whitespace-nowrap tabular-nums xl:px-3.5">
                        {formatFee(tuition)}
                      </td>

                      <td className="px-2.5 py-3.5 whitespace-nowrap xl:px-3.5">
                        <ApprovalPill status={tuition.approvalStatus} />
                      </td>

                      <td className="px-2.5 py-3.5 whitespace-nowrap xl:px-3.5">
                        {renderActiveButton(tuition)}
                      </td>

                      <td className="py-3.5 pr-4 pl-2 text-right whitespace-nowrap xl:pr-5">
                        {renderActions(tuition)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      <Sheet
        open={viewing !== null}
        onOpenChange={(open) => !open && setViewing(null)}
      >
        <SheetContent
          side="right"
          className="w-full overflow-y-auto sm:max-w-md"
        >
          {viewing && (
            <>
              <SheetHeader className="border-b border-border pb-4 text-left">
                <div className="flex flex-wrap items-center gap-1.5 pr-8">
                  <ApprovalPill status={viewing.approvalStatus} />
                  <Badge variant="outline">
                    {isActive(viewing) ? "Active" : "Closed"}
                  </Badge>
                  <Badge variant="outline">{viewing.mode}</Badge>
                </div>
                <SheetTitle className="mt-2 text-lg font-bold">
                  {viewing.title}
                </SheetTitle>
                <SheetDescription>
                  {viewing.subject} · {viewing.classLevel}
                </SheetDescription>
              </SheetHeader>

              <div className="space-y-4 p-4">
                {isHttpUrl(viewing.bannerImage) && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={viewing.bannerImage}
                    alt={viewing.title}
                    className="max-h-44 w-full rounded-xl border border-border object-cover"
                  />
                )}

                <div className="rounded-xl border border-primary/20 bg-primary/5 p-3.5">
                  <p className="text-xs text-muted-foreground">Monthly Fee</p>
                  <p className="mt-0.5 font-mono text-xl font-bold text-primary">
                    {formatFee(viewing, "/mo")}
                  </p>
                </div>

                <div className="space-y-2 rounded-xl border border-border bg-muted/30 p-3.5 text-sm text-muted-foreground">
                  {viewing.location && (
                    <div className="flex items-center gap-2">
                      <MapPin className="size-4 shrink-0 text-primary" />
                      <span>{viewing.location}</span>
                    </div>
                  )}
                  {typeof viewing.daysPerWeek === "number" && (
                    <div className="flex items-center gap-2">
                      <CalendarDays className="size-4 shrink-0 text-primary" />
                      <span>{viewing.daysPerWeek} days/week</span>
                    </div>
                  )}
                </div>

                {viewing.description && (
                  <div className="space-y-1.5">
                    <h3 className="text-sm font-semibold">Description</h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {viewing.description}
                    </p>
                  </div>
                )}

                <div className="flex items-center gap-2 border-t border-border pt-4">
                  <Button
                    type="button"
                    className="flex-1"
                    onClick={() => {
                      const target = viewing
                      setViewing(null)
                      openEdit(target)
                    }}
                  >
                    <SquarePen className="size-4" />
                    Edit Tuition
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setViewing(null)}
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
        open={editing !== null}
        onOpenChange={(open) => {
          if (!open) {
            setEditing(null)
            setEditValues(null)
            setEditErrors({})
          }
        }}
      >
        <SheetContent
          side="right"
          className="w-full overflow-y-auto sm:max-w-lg"
        >
          {editing && editValues && (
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
                    onChange={(e) => updateField("title", e.target.value)}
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
                    <Label htmlFor="edit-mode">Mode</Label>
                    <select
                      id="edit-mode"
                      value={editValues.mode}
                      onChange={(e) =>
                        updateField("mode", e.target.value as TuitionMode)
                      }
                      className="h-8 w-full rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      {MODES.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>

                  {EDIT_GRID_FIELDS.map(({ key, label, type, min, max }) => (
                    <div key={key} className="space-y-1.5">
                      <Label htmlFor={`edit-${key}`}>{label}</Label>
                      <Input
                        id={`edit-${key}`}
                        type={type}
                        min={min}
                        max={max}
                        value={editValues[key]}
                        onChange={(e) => updateField(key, e.target.value)}
                        aria-invalid={Boolean(editErrors[key])}
                      />
                      {editErrors[key] && (
                        <p className="text-xs text-destructive">
                          {editErrors[key]}
                        </p>
                      )}
                    </div>
                  ))}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="edit-bannerImage">Banner Image</Label>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Input
                      ref={editBannerInputRef}
                      id="edit-bannerImage"
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleEditBannerChange}
                      disabled={isUploadingBanner}
                      aria-invalid={Boolean(editErrors.bannerImage)}
                      className="max-w-64 cursor-pointer file:mr-3 file:cursor-pointer"
                    />
                    {editValues.bannerImage && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={clearEditBanner}
                        disabled={isUploadingBanner}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="size-3.5" />
                        Remove
                      </Button>
                    )}
                  </div>
                  <p
                    className={cn(
                      "text-xs",
                      isUploadingBanner
                        ? "inline-flex items-center gap-1.5 font-medium text-foreground"
                        : "text-muted-foreground"
                    )}
                  >
                    {isUploadingBanner ? (
                      <>
                        <Loader2 className="size-3 animate-spin" />
                        Uploading image…
                      </>
                    ) : (
                      <>
                        PNG, JPG or WebP · max 5 MB · uploaded to ImgBB
                        {editBannerFileName && (
                          <span className="font-medium text-foreground">
                            {" "}
                            · {editBannerFileName}
                          </span>
                        )}
                      </>
                    )}
                  </p>
                  {editErrors.bannerImage && (
                    <p className="text-xs text-destructive">
                      {editErrors.bannerImage}
                    </p>
                  )}

                  {isHttpUrl(editValues.bannerImage) && (
                    <BannerThumb
                      src={editValues.bannerImage}
                      alt="Banner preview"
                      className="mt-1 h-24 w-full"
                    />
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="edit-description">Description</Label>
                  <textarea
                    id="edit-description"
                    rows={4}
                    value={editValues.description}
                    onChange={(e) => updateField("description", e.target.value)}
                    aria-invalid={Boolean(editErrors.description)}
                    className="min-h-24 w-full resize-y rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive dark:bg-input/30"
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
                    disabled={savingEdit}
                    onClick={() => {
                      setEditing(null)
                      setEditValues(null)
                      setEditErrors({})
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={savingEdit || isUploadingBanner}
                  >
                    {savingEdit ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        Saving…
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
