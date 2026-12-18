"use client"

import { useState } from "react"
import { BadgeCheck, Crown, Mail, Pencil, Phone, UserRound } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { ProfileForm, type ProfileFormUser } from "./profile-form"

const ROLE_STYLES: Record<string, string> = {
  student: "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  tutor:
    "border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300",
  admin:
    "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}

function InfoRow({
  icon: Icon,
  label,
  value,
  mono,
}: {
  icon: typeof Mail
  label: string
  value?: string
  mono?: boolean
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
        <Icon className="size-4" />
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
          {label}
        </p>
        <p
          className={cn(
            "truncate text-sm text-foreground",
            mono && "font-mono text-xs"
          )}
        >
          {value || "—"}
        </p>
      </div>
    </div>
  )
}

interface ProfileCardProps {
  user: ProfileFormUser
}

export function ProfileCard({ user }: ProfileCardProps) {
  const [isEditing, setIsEditing] = useState(false)

  if (isEditing) {
    return (
      <div className="p-5">
        <ProfileForm user={user} onCancel={() => setIsEditing(false)} />
      </div>
    )
  }

  const imageUrl = user.image.trim()
  const showImage = /^https?:\/\//i.test(imageUrl)

  return (
    <div>
      {/* Identity header */}
      <div className="flex flex-wrap items-center gap-4 border-b border-border bg-muted/50 px-5 py-5">
        <Avatar size="lg" className="size-16">
          {showImage && <AvatarImage src={imageUrl} alt={user.name} />}
          <AvatarFallback className="bg-primary/10 text-lg font-bold text-primary">
            {initials(user.name) || "?"}
          </AvatarFallback>
        </Avatar>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="truncate text-lg font-semibold text-foreground">
              {user.name || "Unnamed user"}
            </h2>
            <span
              className={cn(
                "inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize",
                ROLE_STYLES[user.role] ??
                  "border-border bg-muted text-muted-foreground"
              )}
            >
              {user.role}
            </span>
          </div>
          <p className="mt-0.5 flex items-center gap-1.5 truncate text-sm text-muted-foreground">
            <Mail className="size-3.5 shrink-0" />
            {user.email}
          </p>
        </div>

        <Button
          type="button"
          size="sm"
          onClick={() => setIsEditing(true)}
          className="rounded-lg"
        >
          <Pencil className="size-3.5" />
          Edit profile
        </Button>
      </div>

      {/* Read-only details */}
      <div className="grid gap-5 p-5 sm:grid-cols-2">
        <InfoRow icon={UserRound} label="Name" value={user.name} />
        <InfoRow icon={Phone} label="Phone" value={user.phone} />
        <InfoRow icon={Mail} label="Email" value={user.email} />

        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
            <Crown className="size-4" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
              Plan
            </p>
            <span className="inline-flex items-center gap-1 text-sm font-medium text-foreground">
              {user.premium ? (
                <>
                  <BadgeCheck className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                  Pro member
                </>
              ) : (
                "Free plan"
              )}
            </span>
          </div>
        </div>

        <div className="sm:col-span-2">
          <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
            Bio
          </p>
          <p className="mt-1 text-sm whitespace-pre-wrap text-foreground">
            {user.bio ||
              "No bio yet — add one so students can get to know you."}
          </p>
        </div>
      </div>
    </div>
  )
}
