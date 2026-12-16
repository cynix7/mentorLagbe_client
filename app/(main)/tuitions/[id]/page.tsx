import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  BookOpen,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  Clock,
  Globe,
  GraduationCap,
  ImageIcon,
  Mail,
  MapPin,
  Monitor,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react"

import { TUITION_MODE_BADGE_STYLES } from "@/components/tuitions/tuition-card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { getTuitionById, type ApiTuition } from "@/lib/api/tuitions"
import type { TuitionMode } from "@/lib/tuitions"
import { cn } from "@/lib/utils"

interface TuitionDetailsPageProps {
  params: Promise<{ id: string }>
}

const isHttpUrl = (value = "") => /^https?:\/\/.+/i.test(value.trim())

function isTuitionActive(tuition: ApiTuition): boolean {
  if (typeof tuition.activeStatus === "string") {
    return tuition.activeStatus.toLowerCase() === "active"
  }
  if (typeof tuition.activeStatus === "boolean") return tuition.activeStatus
  if (typeof tuition.isActive === "boolean") return tuition.isActive
  if (typeof tuition.status === "string") {
    return tuition.status.toLowerCase() === "active"
  }
  return false
}

function formatMonthlyFee(tuition: ApiTuition): string {
  if (tuition.salaryLabel) return tuition.salaryLabel
  const fee = tuition.monthlyFee ?? tuition.salary
  return typeof fee === "number" ? `৳${fee.toLocaleString()}` : "Negotiable"
}

function formatSchedule(tuition: ApiTuition): string {
  const parts: string[] = []
  if (typeof tuition.daysPerWeek === "number") {
    parts.push(`${tuition.daysPerWeek} days / week`)
  }
  if (tuition.schedule) {
    parts.push(tuition.schedule)
  }
  return parts.length > 0 ? parts.join(" · ") : "Flexible / By discussion"
}

function getInitials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "VT"
  )
}

export async function generateMetadata({
  params,
}: TuitionDetailsPageProps): Promise<Metadata> {
  const { id } = await params
  const tuition = await getTuitionById(id)

  if (!tuition) {
    return {
      title: "Tuition Not Found | MentorLagbe",
    }
  }

  return {
    title: `${tuition.title || "Tuition Details"} | MentorLagbe`,
    description:
      tuition.description?.slice(0, 155) ||
      `${tuition.subject ?? "Subject"} tuition for ${tuition.classLevel ?? "students"} on MentorLagbe.`,
  }
}

export default async function TuitionDetailsPage({
  params,
}: TuitionDetailsPageProps) {
  const { id } = await params
  const tuition = await getTuitionById(id)

  if (!tuition) {
    notFound()
  }

  const mode = (tuition.mode || "Home Tuition") as TuitionMode
  const modeStyle =
    TUITION_MODE_BADGE_STYLES[mode] ?? TUITION_MODE_BADGE_STYLES.Offline
  const active = isTuitionActive(tuition)
  const isApproved = tuition.approvalStatus === "approved"
  const tutorName =
    tuition.tutorName || tuition.preferredTutor || "Verified Tutor"
  const tutorAvatar = tuition.tutorImage || tuition.tutorAvatar
  const monthlyFee = formatMonthlyFee(tuition)
  const scheduleText = formatSchedule(tuition)
  const locationText = tuition.location || mode
  const hasBanner = isHttpUrl(tuition.bannerImage)
  const isOnline = mode === "Online"

  return (
    <div className="flex flex-1 flex-col bg-background">
      <section className="border-b border-border/70 bg-gradient-to-b from-primary/[0.06] via-background to-background">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          <Button
            variant="ghost"
            size="sm"
            nativeButton={false}
            render={<Link href="/tuitions" />}
            className="mb-4 -ml-2 text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            Back to Tuitions
          </Button>

          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className={cn("gap-1 font-semibold", modeStyle)}
            >
              <Monitor className="size-3" />
              {mode}
            </Badge>

            {isApproved && (
              <Badge
                variant="outline"
                className="gap-1 border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
              >
                <ShieldCheck className="size-3" />
                Approved
              </Badge>
            )}

            <Badge
              variant="outline"
              className={cn(
                "gap-1",
                active
                  ? "border-primary/30 bg-primary/10 text-primary"
                  : "border-border bg-muted text-muted-foreground"
              )}
            >
              <CheckCircle2 className="size-3" />
              {active ? "Active" : "Closed"}
            </Badge>

            {tuition.tuitionCode && (
              <Badge variant="secondary" className="font-mono text-xs">
                {tuition.tuitionCode}
              </Badge>
            )}
          </div>

          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            {tuition.title || "Tuition Details"}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
              <BookOpen className="size-4 text-primary" />
              {tuition.subject || "General"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <GraduationCap className="size-4 text-primary" />
              {tuition.classLevel || "All Levels"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              {isOnline ? (
                <Globe className="size-4 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <MapPin className="size-4 text-amber-600 dark:text-amber-400" />
              )}
              {locationText}
            </span>
            {tuition.postedAgo && (
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-4 text-muted-foreground" />
                {tuition.postedAgo}
              </span>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <div className="overflow-hidden rounded-2xl border border-border/85 bg-card shadow-sm">
              {hasBanner ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={tuition.bannerImage}
                  alt={tuition.title || "Tuition banner"}
                  className="aspect-[16/8] w-full object-cover"
                />
              ) : (
                <div className="flex aspect-[16/7] w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-primary/10 via-muted/40 to-background text-muted-foreground">
                  <ImageIcon className="size-10 text-primary/60" />
                  <span className="text-sm font-medium">
                    {tuition.subject || "Tuition"} ·{" "}
                    {tuition.classLevel || "MentorLagbe"}
                  </span>
                </div>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-border/85 bg-card p-4 shadow-sm">
                <p className="text-xs font-medium text-muted-foreground">
                  Subject
                </p>
                <p className="mt-1 flex items-center gap-2 text-base font-semibold text-foreground">
                  <BookOpen className="size-4 shrink-0 text-primary" />
                  {tuition.subject || "Not specified"}
                </p>
              </div>

              <div className="rounded-2xl border border-border/85 bg-card p-4 shadow-sm">
                <p className="text-xs font-medium text-muted-foreground">
                  Class Level
                </p>
                <p className="mt-1 flex items-center gap-2 text-base font-semibold text-foreground">
                  <GraduationCap className="size-4 shrink-0 text-primary" />
                  {tuition.classLevel || "Not specified"}
                </p>
              </div>

              <div className="rounded-2xl border border-border/85 bg-card p-4 shadow-sm">
                <p className="text-xs font-medium text-muted-foreground">
                  Schedule
                </p>
                <p className="mt-1 flex items-center gap-2 text-base font-semibold text-foreground">
                  {typeof tuition.daysPerWeek === "number" ? (
                    <CalendarDays className="size-4 shrink-0 text-primary" />
                  ) : (
                    <CalendarClock className="size-4 shrink-0 text-primary" />
                  )}
                  {scheduleText}
                </p>
              </div>

              <div className="rounded-2xl border border-border/85 bg-card p-4 shadow-sm">
                <p className="text-xs font-medium text-muted-foreground">
                  Location / Mode
                </p>
                <p className="mt-1 flex items-center gap-2 text-base font-semibold text-foreground">
                  {isOnline ? (
                    <Globe className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <MapPin className="size-4 shrink-0 text-primary" />
                  )}
                  <span>
                    {tuition.location ? `${tuition.location} (${mode})` : mode}
                  </span>
                </p>
              </div>
            </div>

            <div className="space-y-3 rounded-2xl border border-border/85 bg-card p-6 shadow-sm">
              <h2 className="text-lg font-bold tracking-tight text-foreground">
                Tuition Description
              </h2>
              <p className="text-sm leading-relaxed whitespace-pre-line text-muted-foreground sm:text-base">
                {tuition.description?.trim() ||
                  "No detailed description was provided for this tuition listing."}
              </p>
            </div>
          </div>

          <aside className="space-y-6">
            <div className="rounded-2xl border border-primary/25 bg-card p-6 shadow-sm">
              <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Monthly Fee
              </p>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="font-mono text-3xl font-extrabold text-primary">
                  {monthlyFee}
                </span>
                {monthlyFee !== "Negotiable" && !monthlyFee.includes("/mo") && (
                  <span className="text-sm text-muted-foreground">/month</span>
                )}
              </div>

              <div className="mt-4 space-y-2 border-t border-border/70 pt-4 text-sm text-muted-foreground">
                <div className="flex items-center justify-between gap-2">
                  <span>Mode</span>
                  <span className="font-medium text-foreground">{mode}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span>Schedule</span>
                  <span className="font-medium text-foreground">
                    {scheduleText}
                  </span>
                </div>
                {typeof tuition.applicantsCount === "number" && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="size-3.5 text-primary" />
                      Applicants
                    </span>
                    <span className="font-medium text-foreground">
                      {tuition.applicantsCount} applied
                    </span>
                  </div>
                )}
                {tuition.studentGender && (
                  <div className="flex items-center justify-between gap-2">
                    <span>Student Preference</span>
                    <span className="font-medium text-foreground">
                      {tuition.studentGender}
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-6 space-y-2.5">
                <Button
                  size="lg"
                  nativeButton={false}
                  disabled={!active}
                  className="w-full gap-2 rounded-xl"
                  render={<Link href="/sign-up" />}
                >
                  {active ? "Apply for This Tuition" : "Tuition Closed"}
                  {active && <ArrowRight className="size-4" />}
                </Button>
                <Button
                  variant="outline"
                  nativeButton={false}
                  className="w-full rounded-xl"
                  render={<Link href="/tuitions" />}
                >
                  Browse More Tuitions
                </Button>
              </div>
            </div>

            <div className="rounded-2xl border border-border/85 bg-card p-6 shadow-sm">
              <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Tutor Profile Summary
              </p>

              <div className="mt-4 flex items-center gap-3.5">
                <Avatar size="lg">
                  {isHttpUrl(tutorAvatar) && (
                    <AvatarImage src={tutorAvatar} alt={tutorName} />
                  )}
                  <AvatarFallback className="bg-primary/10 font-semibold text-primary">
                    {getInitials(tutorName)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <h2 className="truncate text-base font-bold text-foreground">
                      {tutorName}
                    </h2>
                    <BadgeCheck
                      aria-label="Verified Tutor"
                      className="size-4 shrink-0 text-primary"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {tuition.tutorQualification || "Verified MentorLagbe Tutor"}
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-2.5 border-t border-border/70 pt-4 text-sm text-muted-foreground">
                <p className="flex items-start gap-2">
                  <UserCheck className="mt-0.5 size-4 shrink-0 text-primary" />
                  <span>
                    {tuition.tutorBio ||
                      `Teaching ${tuition.subject || "core subjects"} (${tuition.classLevel || "all levels"}) via ${mode}.`}
                  </span>
                </p>
                {tuition.tutorEmail && (
                  <p className="flex items-center gap-2 truncate">
                    <Mail className="size-4 shrink-0 text-primary" />
                    <span className="truncate">{tuition.tutorEmail}</span>
                  </p>
                )}
                <p className="flex items-center gap-2">
                  <MapPin className="size-4 shrink-0 text-primary" />
                  <span>{locationText}</span>
                </p>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  )
}
