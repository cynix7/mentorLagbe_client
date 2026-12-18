"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ImageIcon,
  Loader2,
  Send,
  Sparkles,
  Trash2,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { authClient } from "@/lib/auth-client"
import type { TuitionMode } from "@/lib/tuitions"
import { cn } from "@/lib/utils"
import { postTuition, getTuitionsCount } from "@/lib/actions/tuitions"
import { getPremiumUserById } from "@/lib/api/user"

const TUITION_MODES: TuitionMode[] = [
  "Online",
  "Offline",
  "Home Tuition",
  "Group Batch",
]

export interface FormValues {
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

type FormErrors = Partial<Record<keyof FormValues, string>>

const INITIAL_VALUES: FormValues = {
  title: "",
  subject: "",
  classLevel: "",
  mode: "Home Tuition",
  location: "",
  monthlyFee: "",
  daysPerWeek: "",
  description: "",
  bannerImage: "",
}

const controlClassName =
  "w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-base transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30"

const MAX_IMAGE_BYTES = 5 * 1024 * 1024 // 5 MB

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value)
    return parsed.protocol === "http:" || parsed.protocol === "https:"
  } catch {
    return false
  }
}

function validateForm(values: FormValues): FormErrors {
  const errors: FormErrors = {}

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
    errors.mode = "Please select a valid tuition mode."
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
    errors.bannerImage = "Banner image is required — upload an image."
  } else if (!isValidHttpUrl(values.bannerImage.trim())) {
    errors.bannerImage = "Enter a valid http:// or https:// image URL."
  }

  return errors
}

export default function PostTuitionPage() {
  const router = useRouter()
  const { data: session } = authClient.useSession()
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES)
  const [errors, setErrors] = useState<FormErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null)
  const [bannerFileName, setBannerFileName] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const bannerInputRef = useRef<HTMLInputElement>(null)

  // Free plan limit: 2 tuition posts → redirect to pricing, same check as
  // the student 5-application limit. If a check fails, still allow posting.
  useEffect(() => {
    if (!session || session.user.role !== "tutor") return

    let cancelled = false
    ;(async () => {
      try {
        const premiumResult = await getPremiumUserById(session.user.id)
        const response = await getTuitionsCount(
          `tutorEmail=${encodeURIComponent(session.user.email)}`
        )
        const count = response?.count ?? 0

        if (!cancelled && !premiumResult.premium && count >= 2) {
          toast.error("Free plan allows up to 2 tuition posts.")
          router.replace("/pricing")
        }
      } catch (error) {
        console.error("Error checking plan limits:", error)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [session, router])

  function updateField<K extends keyof FormValues>(
    field: K,
    value: FormValues[K]
  ) {
    setValues((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  /**
   * Banner image chosen by the user: validates the file, uploads it to
   * ImgBB and stores the returned URL in `values.bannerImage`, which is
   * sent as-is when the tuition is posted.
   */
  async function handleBannerChange(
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

    setIsUploading(true)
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
      setBannerFileName(file.name)
    } catch {
      toast.error("Image upload failed. Check your connection and try again.")
      input.value = ""
    } finally {
      setIsUploading(false)
    }
  }

  function clearBanner() {
    updateField("bannerImage", "")
    setBannerFileName(null)
    if (bannerInputRef.current) bannerInputRef.current.value = ""
  }

  function resetForm() {
    setValues(INITIAL_VALUES)
    setErrors({})
    setSubmitError(null)
    setSubmitSuccess(null)
    setBannerFileName(null)
    if (bannerInputRef.current) bannerInputRef.current.value = ""
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitError(null)
    setSubmitSuccess(null)

    const validationErrors = validateForm(values)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setIsSubmitting(true)
    try {
      const payload = {
        title: values.title.trim(),
        subject: values.subject.trim(),
        classLevel: values.classLevel.trim(),
        mode: values.mode,
        location:
          values.location.trim() || (values.mode === "Online" ? "Online" : ""),
        monthlyFee: Number(values.monthlyFee),
        daysPerWeek: Number(values.daysPerWeek),
        description: values.description.trim(),
        bannerImage: values.bannerImage.trim(),
        approvalStatus: "pending" as const,
        activeStatus: "active" as const,
        tutorId: session?.user?.id,
        tutorName: session?.user?.name,
        tutorEmail: session?.user?.email,
      }

      const data = (await postTuition(payload)) as {
        message?: string
      }

      const successMessage =
        data?.message ||
        "Tuition submitted with pending status. An admin will review it shortly."
      setSubmitSuccess(successMessage)
      resetForm()
      toast.success(successMessage)
      router.push("/dashboard/tutor/my-tuitions")
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Unable to submit tuition. Make sure the backend API is running."
      setSubmitError(errorMessage)
      toast.error(errorMessage)
    } finally {
      setIsSubmitting(false)
    }
  }

  const hasPreviewUrl = isValidHttpUrl(values.bannerImage.trim())

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 p-4 sm:p-6 lg:p-8">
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
            Post a New Tuition
          </h1>
          <p className="text-sm text-muted-foreground">
            Create a tuition listing. New posts are saved with{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 text-xs">
              pending
            </code>{" "}
            approval status until reviewed by an admin.
          </p>
        </div>

        <Badge variant="secondary" className="gap-1.5 px-3 py-1">
          <Sparkles className="size-3.5 text-primary" />
          Free: max 2 posts · Pro: unlimited
        </Badge>
      </div>

      {submitError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-destructive/40 bg-destructive/10 p-3.5 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{submitError}</span>
        </div>
      )}

      {submitSuccess && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3.5 text-sm text-emerald-700 dark:text-emerald-300"
        >
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
            <span>{submitSuccess}</span>
          </div>
          <Button
            size="sm"
            variant="outline"
            nativeButton={false}
            render={<Link href="/dashboard/tutor/my-tuitions" />}
          >
            View My Tuitions
          </Button>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-6 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="title">Tuition Title</Label>
            <Input
              id="title"
              name="title"
              placeholder="e.g. HSC Physics & Higher Math Home Tutor"
              value={values.title}
              onChange={(e) => updateField("title", e.target.value)}
              aria-invalid={Boolean(errors.title)}
            />
            {errors.title && (
              <p className="text-xs text-destructive">{errors.title}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="subject">Subject</Label>
            <Input
              id="subject"
              name="subject"
              placeholder="e.g. Physics, Mathematics"
              value={values.subject}
              onChange={(e) => updateField("subject", e.target.value)}
              aria-invalid={Boolean(errors.subject)}
            />
            {errors.subject && (
              <p className="text-xs text-destructive">{errors.subject}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="classLevel">Class Level</Label>
            <Input
              id="classLevel"
              name="classLevel"
              placeholder="e.g. Class 9-10, HSC, O-Level"
              value={values.classLevel}
              onChange={(e) => updateField("classLevel", e.target.value)}
              aria-invalid={Boolean(errors.classLevel)}
            />
            {errors.classLevel && (
              <p className="text-xs text-destructive">{errors.classLevel}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="mode">Mode</Label>
            <select
              id="mode"
              name="mode"
              value={values.mode}
              onChange={(e) =>
                updateField("mode", e.target.value as TuitionMode)
              }
              aria-invalid={Boolean(errors.mode)}
              className={cn(controlClassName, "h-8 bg-background")}
            >
              {TUITION_MODES.map((mode) => (
                <option key={mode} value={mode}>
                  {mode}
                </option>
              ))}
            </select>
            {errors.mode && (
              <p className="text-xs text-destructive">{errors.mode}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="location">Location</Label>
            <Input
              id="location"
              name="location"
              placeholder={
                values.mode === "Online"
                  ? "Optional for Online (e.g. Zoom / Google Meet)"
                  : "e.g. Dhanmondi, Dhaka"
              }
              value={values.location}
              onChange={(e) => updateField("location", e.target.value)}
              aria-invalid={Boolean(errors.location)}
            />
            {errors.location && (
              <p className="text-xs text-destructive">{errors.location}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="monthlyFee">Monthly Fee (BDT)</Label>
            <Input
              id="monthlyFee"
              name="monthlyFee"
              type="number"
              min={1}
              step={100}
              placeholder="e.g. 6000"
              value={values.monthlyFee}
              onChange={(e) => updateField("monthlyFee", e.target.value)}
              aria-invalid={Boolean(errors.monthlyFee)}
            />
            {errors.monthlyFee && (
              <p className="text-xs text-destructive">{errors.monthlyFee}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="daysPerWeek">Days / Week</Label>
            <Input
              id="daysPerWeek"
              name="daysPerWeek"
              type="number"
              min={1}
              max={7}
              placeholder="e.g. 4"
              value={values.daysPerWeek}
              onChange={(e) => updateField("daysPerWeek", e.target.value)}
              aria-invalid={Boolean(errors.daysPerWeek)}
            />
            {errors.daysPerWeek && (
              <p className="text-xs text-destructive">{errors.daysPerWeek}</p>
            )}
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="bannerImage">Banner Image</Label>
            <div className="flex flex-wrap items-center gap-3">
              <Input
                ref={bannerInputRef}
                id="bannerImage"
                name="bannerImage"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleBannerChange}
                disabled={isUploading}
                aria-invalid={Boolean(errors.bannerImage)}
                className="max-w-sm cursor-pointer file:mr-3 file:cursor-pointer"
              />
              {values.bannerImage && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={clearBanner}
                  disabled={isUploading}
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
                isUploading
                  ? "inline-flex items-center gap-1.5 font-medium text-foreground"
                  : "text-muted-foreground"
              )}
            >
              {isUploading ? (
                <>
                  <Loader2 className="size-3 animate-spin" />
                  Uploading image…
                </>
              ) : (
                <>
                  PNG, JPG or WebP · max 5 MB · uploaded to ImgBB
                  {bannerFileName && (
                    <span className="font-medium text-foreground">
                      {" "}
                      · {bannerFileName}
                    </span>
                  )}
                </>
              )}
            </p>
            {errors.bannerImage && (
              <p className="text-xs text-destructive">{errors.bannerImage}</p>
            )}

            {hasPreviewUrl && (
              <div className="mt-2 overflow-hidden rounded-xl border border-border bg-muted/30">
                <div className="flex items-center gap-1.5 border-b border-border px-3 py-1.5 text-xs text-muted-foreground">
                  <ImageIcon className="size-3.5" />
                  Banner Preview
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={values.bannerImage.trim()}
                  alt="Tuition banner preview"
                  className="max-h-48 w-full object-cover"
                />
              </div>
            )}
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="description">Description</Label>
            <textarea
              id="description"
              name="description"
              rows={4}
              placeholder="Describe teaching methodology, syllabus coverage, preferred student background, and timing flexibility..."
              value={values.description}
              onChange={(e) => updateField("description", e.target.value)}
              aria-invalid={Boolean(errors.description)}
              className={cn(controlClassName, "min-h-28 resize-y")}
            />
            {errors.description && (
              <p className="text-xs text-destructive">{errors.description}</p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-4">
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting}
            onClick={resetForm}
          >
            Reset
          </Button>
          <Button type="submit" disabled={isSubmitting || isUploading}>
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <Send className="size-4" />
                Post Tuition
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}
