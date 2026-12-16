import Link from "next/link"
import { BookOpen, GraduationCap, Monitor, User } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { TuitionItem, TuitionMode } from "@/lib/tuitions"
import { cn } from "@/lib/utils"

export const TUITION_MODE_BADGE_STYLES: Record<TuitionMode, string> = {
  Online:
    "border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-800 dark:bg-violet-950/60 dark:text-violet-300",
  Offline:
    "border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300",
  "Home Tuition":
    "border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300",
  "Group Batch":
    "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-300",
}

interface TuitionCardProps {
  tuition: TuitionItem & { _id?: string }
  onViewDetails?: (tuition: TuitionItem) => void
}

function formatMonthlyFee(tuition: TuitionItem) {
  if (tuition.salaryLabel) return tuition.salaryLabel
  const fee = tuition.monthlyFee ?? tuition.salary
  return typeof fee === "number" ? `৳${fee.toLocaleString()}/mo` : "Negotiable"
}

export function TuitionCard({ tuition, onViewDetails }: TuitionCardProps) {
  const modeLabel =
    tuition.mode === "Home Tuition" || tuition.mode === "Group Batch"
      ? "Offline"
      : tuition.mode
  const detailId = tuition._id || tuition.id
  const detailHref = detailId
    ? `/tuitions/${encodeURIComponent(detailId)}`
    : "/tuitions"

  return (
    <article className="flex h-full w-full flex-col justify-between rounded-2xl border border-border/85 bg-card p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/45 hover:shadow-lg">
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <Badge
            variant="outline"
            className={cn(
              "gap-1 font-semibold",
              TUITION_MODE_BADGE_STYLES[tuition.mode]
            )}
          >
            <Monitor className="size-3" />
            {modeLabel}
          </Badge>
          <span className="text-xs font-medium text-muted-foreground">
            {tuition.classLevel}
          </span>
        </div>

        <div>
          <h3 className="line-clamp-2 text-lg font-bold tracking-tight text-foreground">
            {tuition.title}
          </h3>
        </div>

        <div className="space-y-2 border-t border-border/70 pt-3 text-sm text-muted-foreground">
          <p className="flex items-center gap-2">
            <BookOpen className="size-4 shrink-0 text-primary" />
            <span className="truncate">
              <strong className="font-medium text-foreground">Subject:</strong>{" "}
              {tuition.subject}
            </span>
          </p>
          <p className="flex items-center gap-2">
            <GraduationCap className="size-4 shrink-0 text-primary" />
            <span className="truncate">
              <strong className="font-medium text-foreground">Class:</strong>{" "}
              {tuition.classLevel}
            </span>
          </p>
          <p className="flex items-center gap-2">
            <User className="size-4 shrink-0 text-primary" />
            <span className="truncate">
              <strong className="font-medium text-foreground">Tutor:</strong>{" "}
              {tuition.tutorName || tuition.preferredTutor || "Verified Tutor"}
            </span>
          </p>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-border/70 pt-4">
        <div>
          <p className="text-xs text-muted-foreground">Monthly Fee</p>
          <p className="text-lg font-bold text-foreground">
            {formatMonthlyFee(tuition)}
          </p>
        </div>

        {onViewDetails ? (
          <Button
            type="button"
            size="sm"
            className="rounded-xl px-4"
            onClick={() => onViewDetails(tuition)}
          >
            View Details
          </Button>
        ) : (
          <Button
            size="sm"
            nativeButton={false}
            className="rounded-xl px-4"
            render={<Link href={detailHref} />}
          >
            View Details
          </Button>
        )}
      </div>
    </article>
  )
}
