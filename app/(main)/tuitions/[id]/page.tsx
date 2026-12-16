import Link from "next/link"
import { notFound } from "next/navigation"
import {
  ArrowLeft,
  BadgeCheck,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Globe,
  GraduationCap,
  ImageIcon,
  Mail,
  MapPin,
  Monitor,
  ShieldCheck,
} from "lucide-react"

import {
  ApplyTuitionButton,
  type TuitionDetails,
} from "@/components/tuitions/apply-tuition-button"
import { TUITION_MODE_BADGE_STYLES } from "@/components/tuitions/tuition-card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { getTuitionById } from "@/lib/api/tuitions"
import type { TuitionMode } from "@/lib/tuitions"
import { cn } from "@/lib/utils"

const isHttpUrl = (value = "") => /^https?:\/\/.+/i.test(value.trim())

function isTuitionActive(tuition: TuitionDetails): boolean {
  if (typeof tuition.activeStatus === "string") {
    return tuition.activeStatus.toLowerCase() === "active"
  }
  if (typeof tuition.activeStatus === "boolean") return tuition.activeStatus
  if (typeof tuition.isActive === "boolean") return tuition.isActive
  return tuition.status?.toLowerCase() === "active"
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

export default async function TuitionDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const tuition = (await getTuitionById(id)) as TuitionDetails | null

  if (!tuition) {
    notFound()
  }

  const mode = (tuition.mode || "Home Tuition") as TuitionMode
  const modeStyle =
    TUITION_MODE_BADGE_STYLES[mode] ?? TUITION_MODE_BADGE_STYLES.Offline
  const active = isTuitionActive(tuition)
  const tutorName = tuition.tutorName || "Verified Tutor"
  const fee = tuition.monthlyFee ?? tuition.salary
  const monthlyFee =
    typeof fee === "number" ? `৳${fee.toLocaleString()}` : "Negotiable"
  const scheduleText =
    typeof tuition.daysPerWeek === "number"
      ? `${tuition.daysPerWeek} days / week`
      : tuition.schedule || "Flexible / By discussion"
  const locationText = tuition.location || mode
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

            {tuition.approvalStatus === "approved" && (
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
          </div>

          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            {tuition.title || "Tuition Details"}
          </h1>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <div className="overflow-hidden rounded-2xl border border-border/85 bg-card shadow-sm">
              {isHttpUrl(tuition.bannerImage) ? (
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
                  <CalendarDays className="size-4 shrink-0 text-primary" />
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
                {monthlyFee !== "Negotiable" && (
                  <span className="text-sm text-muted-foreground">/month</span>
                )}
              </div>

              <div className="mt-6 space-y-2.5">
                <ApplyTuitionButton active={active} tuition={tuition} />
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
                    Verified MentorLagbe Tutor
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-2.5 border-t border-border/70 pt-4 text-sm text-muted-foreground">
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
