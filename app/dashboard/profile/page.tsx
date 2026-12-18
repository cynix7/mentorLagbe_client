import { redirect } from "next/navigation"

import { getSession } from "@/lib/core/server"

import { ProfileCard } from "./profile-card"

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
          Your account details and how you appear to others on MentorLagbe.
        </p>
      </div>

      <div className="mt-8 overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <ProfileCard
          user={{
            name: user.name ?? "",
            email: user.email,
            role: user.role ?? "student",
            phone: user.phone ?? "",
            bio: user.bio ?? "",
            image: user.image ?? "",
            premium: user.premium === true,
          }}
        />
      </div>
    </div>
  )
}
