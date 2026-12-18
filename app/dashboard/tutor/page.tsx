import { redirect } from "next/navigation"
import { BookOpen, CheckCircle2, Crown, Users } from "lucide-react"

import { StatCard } from "@/components/dashboard/stat-card"
import { getApplications } from "@/lib/actions/applications"
import { getTuitions } from "@/lib/api/tuitions"
import { getPremiumUserById } from "@/lib/api/user"
import { getSession } from "@/lib/core/server"

interface TutorTuition {
  approvalStatus?: string
  activeStatus?: string | boolean
  isActive?: boolean
  status?: string
}

interface TutorApplication {
  status?: string
}

// Mirrors the active check used on the public Browse Tuitions page
function isTuitionActive(tuition: TutorTuition): boolean {
  if (typeof tuition.activeStatus === "string") {
    return tuition.activeStatus.toLowerCase() === "active"
  }
  if (typeof tuition.activeStatus === "boolean") return tuition.activeStatus
  if (typeof tuition.isActive === "boolean") return tuition.isActive
  return tuition.status?.toLowerCase() === "active"
}

function isApproved(tuition: TutorTuition): boolean {
  return tuition.approvalStatus?.toLowerCase() === "approved"
}

const Page = async () => {
  const session = await getSession()

  if (!session?.user?.email) {
    redirect("/sign-in?redirectTo=/dashboard/tutor")
  }

  if (session.user.role !== "tutor") {
    redirect(`/dashboard/${session.user.role}`)
  }

  const { id: userId, name, email } = session.user
  const query = `tutorEmail=${encodeURIComponent(email)}`

  const [tuitionsResult, applicationsResult, premiumResult] = await Promise.all(
    [
      getTuitions(query).catch(() => []),
      getApplications(query).catch(() => []),
      getPremiumUserById(userId).catch(() => ({ premium: false })),
    ]
  )

  const tuitions: TutorTuition[] = Array.isArray(tuitionsResult)
    ? tuitionsResult
    : (tuitionsResult?.tuitions ?? [])

  const applications: TutorApplication[] = Array.isArray(applicationsResult)
    ? applicationsResult
    : []

  const totalTuitions = tuitions.length
  const approvedTuitions = tuitions.filter(isApproved).length
  const pendingTuitions = tuitions.filter(
    (tuition) => tuition.approvalStatus?.toLowerCase() === "pending"
  ).length
  const liveTuitions = tuitions.filter(
    (tuition) => isApproved(tuition) && isTuitionActive(tuition)
  ).length

  const totalApplicants = applications.length
  const pendingApplicants = applications.filter(
    (application) => application.status?.toLowerCase() === "pending"
  ).length

  const isPro = premiumResult?.premium === true
  const currentPlan = isPro ? "Pro" : "Free"

  return (
    <div className="mx-auto w-full max-w-7xl px-5 py-8 md:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wider text-primary uppercase">
            Tutor Dashboard
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Overview
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Welcome back, {name}. Here&apos;s how your tuitions are performing.
          </p>
        </div>

        <span
          className={
            isPro
              ? "inline-flex w-fit items-center gap-1.5 rounded-full bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-700 dark:text-amber-300"
              : "inline-flex w-fit items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground"
          }
        >
          <Crown className="size-3.5" />
          {currentPlan} plan
        </span>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Tuitions Posted"
          value={totalTuitions}
          icon={BookOpen}
          tone="sky"
          description={
            pendingTuitions > 0
              ? `${approvedTuitions} approved · ${pendingTuitions} awaiting review`
              : `${approvedTuitions} approved by the admin team`
          }
          action={{
            label: "Manage tuitions",
            href: "/dashboard/tutor/my-tuitions",
          }}
        />

        <StatCard
          title="Active / Approved Tuitions"
          value={liveTuitions}
          icon={CheckCircle2}
          tone="emerald"
          description="Live on the public Browse Tuitions page"
        />

        <StatCard
          title="Total Applicants Received"
          value={totalApplicants}
          icon={Users}
          tone="violet"
          description={
            pendingApplicants > 0
              ? `${pendingApplicants} pending your response`
              : "No applications waiting for a response"
          }
          action={{
            label: "Review applicants",
            href: "/dashboard/tutor/applicants",
          }}
        />

        <StatCard
          title="Current Plan"
          value={currentPlan}
          icon={Crown}
          tone={isPro ? "amber" : "primary"}
          description={
            isPro
              ? "Lifetime access — no renewals"
              : "Upgrade for unlimited tuition posts"
          }
          action={
            isPro ? undefined : { label: "Upgrade to Pro", href: "/pricing" }
          }
        />
      </div>
    </div>
  )
}

export default Page
