import Link from "next/link"
import { ArrowRight, type LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

const TONES = {
  primary: "bg-primary/10 text-primary",
  emerald: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  amber: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  violet: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
  sky: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
} as const

export type StatCardTone = keyof typeof TONES

export interface StatCardProps {
  title: string
  value: string | number
  description?: string
  icon: LucideIcon
  tone?: StatCardTone
  action?: {
    label: string
    href: string
  }
  className?: string
}

export function StatCard({
  title,
  value,
  description,
  icon: Icon,
  tone = "primary",
  action,
  className,
}: StatCardProps) {
  return (
    <div
      className={cn(
        "group flex h-full flex-col rounded-2xl border border-border/80 bg-card p-5 shadow-sm transition-shadow hover:shadow-md",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        <span
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-xl",
            TONES[tone]
          )}
        >
          <Icon className="size-5" />
        </span>
      </div>

      <p className="mt-3 text-3xl font-bold tracking-tight text-foreground">
        {value}
      </p>

      {description && (
        <p className="mt-1 text-xs text-muted-foreground">{description}</p>
      )}

      {action && (
        <Link
          href={action.href}
          className="mt-auto inline-flex w-fit items-center gap-1 pt-4 text-xs font-semibold text-primary hover:underline"
        >
          {action.label}
          <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  )
}
