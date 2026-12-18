import { redirect } from "next/navigation"
import { UserRound } from "lucide-react"

import { getSession } from "@/lib/core/server"

import { ProfileForm } from "./profile-form"

export default async function ProfilePage() {
  const session = await getSession()

  if (!session?.user?.email) {
    redirect("/sign-in?redirectTo=/dashboard/profile")
  }

  const { user } = session

  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-8 md:px-8">
      <div className="space-y-1">
        <p className="text-xs font-semibold tracking-wider text-primary uppercase">
          Account
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Profile
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Update your personal details and how you appear to others on
          MentorLagbe.
        </p>
      </div>

      <div className="mt-8 overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="flex items-center gap-3 border-b border-border bg-muted/50 px-5 py-4">
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <UserRound className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground">
              {user.name}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {user.email}
            </p>
          </div>
          <span className="ml-auto inline-flex rounded-full border border-border bg-background px-2.5 py-0.5 text-xs font-semibold text-muted-foreground capitalize">
            {user.role}
          </span>
        </div>

        <div className="p-5">
          <ProfileForm
            user={{
              name: user.name ?? "",
              email: user.email,
              role: user.role ?? "student",
              phone: user.phone ?? "",
              bio: user.bio ?? "",
              image: user.image ?? "",
            }}
          />
        </div>
      </div>
    </div>
  )
}
