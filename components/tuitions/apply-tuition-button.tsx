"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { ArrowRight, Loader2 } from "lucide-react"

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
import type { TuitionItem } from "@/lib/tuitions"
import { cn } from "@/lib/utils"
import {
  applyForTuition,
  getApplications,
  getApplicationsCount,
} from "@/lib/actions/applications"

import type { TuitionApplication } from "@/lib/actions/applications"
import type { ApplicationStatus } from "@/lib/actions/applications"
import { getPremiumUserById } from "@/lib/api/user"

const APPLICATION_STATUS_STYLES: Record<ApplicationStatus, string> = {
  Pending:
    "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  Accepted:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  Rejected: "border-destructive/30 bg-destructive/10 text-destructive",
}

export interface TuitionDetails extends TuitionItem {
  _id?: string
  daysPerWeek?: number
  bannerImage?: string
  activeStatus?: "active" | "closed" | boolean
  tutorId?: string
  tutorEmail?: string
}

interface ApplyTuitionButtonProps {
  active: boolean
  tuition: TuitionDetails
}

export function ApplyTuitionButton(props: ApplyTuitionButtonProps) {
  const { active, tuition } = props

  const { data: session } = authClient.useSession()
  const user = session?.user
  const router = useRouter()

  const [open, setOpen] = useState(false)
  const [isChecking, setIsChecking] = useState(false)
  const [phone, setPhone] = useState("")
  const [preferredSchedule, setPreferredSchedule] = useState("")
  const [learningNote, setLearningNote] = useState("")
  const status: ApplicationStatus = "Pending"
  const appliedDateDisplay = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })

  const handleApplyClick = async () => {
    if (!user) {
      router.push(`/sign-in?redirectTo=/tuitions/${tuition._id}`)
      return
    } else if (user.role !== "student") {
      // Button is disabled for non-students — defensive fallback only
      toast.error("Only students can apply for tuitions.")
      return
    }

    setIsChecking(true)
    try {
      // Run all three pre-checks in parallel — running them one after another
      // made the form take seconds to appear after deploy.
      const [existingResult, premiumResult, countResult] =
        await Promise.allSettled([
          getApplications(`applicantEmail=${encodeURIComponent(user.email)}`),
          getPremiumUserById(user.id),
          getApplicationsCount(`applicantEmail=${user.email}`),
        ])

      // One application per student per tuition
      if (existingResult.status === "fulfilled") {
        const existing = existingResult.value
        const alreadyApplied =
          Array.isArray(existing) &&
          existing.some(
            (item: { tuitionId?: string }) => item.tuitionId === tuition._id
          )
        if (alreadyApplied) {
          toast.error("You have already applied for this tuition.")
          return
        }
      } else {
        console.error(
          "Error checking existing application:",
          existingResult.reason
        )
      }

      // Plan checks: free users are capped at 5 applications → upgrade to Pro.
      // If either check fails, still open the sheet instead of dying silently.
      let premium = true
      if (premiumResult.status === "fulfilled") {
        premium = premiumResult.value?.premium
      } else {
        console.error("Error checking premium status:", premiumResult.reason)
      }

      let count = 0
      if (countResult.status === "fulfilled") {
        count = countResult.value?.count ?? 0
      } else {
        console.error("Error checking plan limits:", countResult.reason)
      }

      if (!premium && count >= 5) {
        router.push("/pricing")
        return
      }

      setOpen(true)
    } finally {
      setIsChecking(false)
    }
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (!user) return

    // Check whether the required tuition information exists
    const { _id, tutorName, tutorEmail, monthlyFee } = tuition

    if (!_id || !tutorName || !tutorEmail || monthlyFee == null) {
      alert("Some tuition information is missing.")
      return
    }

    const application: TuitionApplication = {
      tuitionId: _id,
      title: tuition.title,
      tutorName,
      tutorEmail,
      monthlyFee,

      studentId: user.id,
      studentName: user.name,
      studentEmail: user.email,

      phone,
      preferredSchedule,
      learningNote,

      appliedDate: new Date().toISOString(),
      status: "Pending",
    }

    try {
      const result = await applyForTuition(application)

      if (result.insertedId) {
        toast.success("Application submitted successfully!")
        setOpen(false)
        router.refresh()
        router.push("/tuitions")
      } else {
        toast.error("Failed to submit your application.")
      }
    } catch (error) {
      console.error(error)
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to submit your application."
      )
    }
  }

  // Only students may apply — tutors and admins see a disabled button
  const restricted = user != null && user.role !== "student"
  const roleLabel = user
    ? user.role.charAt(0).toUpperCase() + user.role.slice(1)
    : ""

  return (
    <>
      <Button
        size="lg"
        disabled={!active || restricted || isChecking}
        className="w-full gap-2 rounded-xl"
        onClick={handleApplyClick}
      >
        {isChecking
          ? "Checking Availability..."
          : restricted
            ? "Students Only"
            : active
              ? "Apply for This Tuition"
              : "Tuition Closed"}
        {isChecking ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          active && !restricted && <ArrowRight className="size-4" />
        )}
      </Button>

      {restricted && (
        <p className="mt-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-center text-xs font-medium text-amber-700 dark:text-amber-300">
          Only student accounts can apply—you&apos;re signed in as a {roleLabel}
          .
        </p>
      )}

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="right"
          className="w-full overflow-y-auto sm:max-w-md"
        >
          <SheetHeader className="border-b border-border pb-4 text-left">
            <SheetTitle>Apply for Tuition</SheetTitle>
            <SheetDescription>{tuition.title}</SheetDescription>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
              <span>Applied Date: {appliedDateDisplay}</span>
            </div>
          </SheetHeader>

          <form onSubmit={handleSubmit} className="space-y-4 p-4">
            <div className="space-y-1.5">
              <Label htmlFor="apply-phone">Phone</Label>
              <Input
                id="apply-phone"
                type="tel"
                required
                placeholder="e.g. 017XXXXXXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="apply-schedule">Preferred Schedule</Label>
              <Input
                id="apply-schedule"
                required
                placeholder="e.g. Sun, Tue, Thu at 5:00 PM"
                value={preferredSchedule}
                onChange={(e) => setPreferredSchedule(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="apply-note">Learning Note</Label>
              <textarea
                id="apply-note"
                rows={4}
                required
                placeholder="Share your learning goals or current level..."
                value={learningNote}
                onChange={(e) => setLearningNote(e.target.value)}
                className="min-h-24 w-full resize-y rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
              />
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-border pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">Submit Application</Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>
    </>
  )
}
