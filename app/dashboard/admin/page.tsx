import {
  CircleDollarSign,
  ClipboardCheck,
  GraduationCap,
  Users,
} from "lucide-react"

import { StatCard } from "@/components/dashboard/stat-card"
import { getPayments } from "@/lib/actions/payment"
import { getTuitions } from "@/lib/api/tuitions"
import { getUsers } from "@/lib/api/user"

interface PlatformUser {
  role?: string
}

interface PlatformTuition {
  approvalStatus?: string
}

interface PlatformPayment {
  status?: string
  payment_status?: string
  /** Dollars — added by the checkout-verify backfill */
  amount?: number | null
  /** Stripe minor units (cents) */
  amount_total?: number | null
  currency?: string | null
}

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

function toArray<T>(data: unknown): T[] {
  return Array.isArray(data) ? (data as T[]) : []
}

function isPaid(payment: PlatformPayment): boolean {
  return (
    payment.payment_status?.toLowerCase() === "paid" ||
    payment.status?.toLowerCase() === "complete"
  )
}

function paymentAmount(payment: PlatformPayment): number {
  if (typeof payment.amount === "number") return payment.amount
  if (typeof payment.amount_total === "number")
    return payment.amount_total / 100
  return 0
}

export default async function AdminOverviewPage() {
  const [usersResult, tuitionsResult, paymentsResult] = await Promise.all([
    getUsers().catch(() => []),
    getTuitions().catch(() => []),
    getPayments().catch(() => []),
  ])

  const users = toArray<PlatformUser>(usersResult)
  const tuitions = toArray<PlatformTuition>(tuitionsResult)
  const payments = toArray<PlatformPayment>(paymentsResult)

  const totalUsers = users.length
  const totalTutors = users.filter(
    (user) => user.role?.toLowerCase() === "tutor"
  ).length
  const totalStudents = users.filter(
    (user) => user.role?.toLowerCase() === "student"
  ).length
  const totalAdmins = users.filter(
    (user) => user.role?.toLowerCase() === "admin"
  ).length

  const pendingTuitions = tuitions.filter(
    (tuition) => tuition.approvalStatus?.toLowerCase() === "pending"
  ).length
  const approvedTuitions = tuitions.filter(
    (tuition) => tuition.approvalStatus?.toLowerCase() === "approved"
  ).length
  const rejectedTuitions = tuitions.filter(
    (tuition) => tuition.approvalStatus?.toLowerCase() === "rejected"
  ).length

  const paidPayments = payments.filter(isPaid)
  const totalRevenue = paidPayments.reduce(
    (sum, payment) => sum + paymentAmount(payment),
    0
  )

  return (
    <div className="mx-auto w-full max-w-7xl px-5 py-8 md:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wider text-primary uppercase">
            Admin Dashboard
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Overview
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Platform statistics at a glance — users, tuitions, and Stripe
            revenue.
          </p>
        </div>

        <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
          <span className="size-1.5 rounded-full bg-emerald-500" />
          Live data
        </span>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Users"
          value={totalUsers}
          icon={Users}
          tone="sky"
          description={`${totalStudents} students · ${totalTutors} tutors · ${totalAdmins} admins`}
          action={{ label: "Manage users", href: "/dashboard/admin/users" }}
        />

        <StatCard
          title="Total Tutors"
          value={totalTutors}
          icon={GraduationCap}
          tone="violet"
          description={
            totalTutors > 0
              ? "Registered tutors on the platform"
              : "No tutors registered yet"
          }
          action={{ label: "View users", href: "/dashboard/admin/users" }}
        />

        <StatCard
          title="Pending vs. Approved Tuitions"
          value={`${pendingTuitions} / ${approvedTuitions}`}
          icon={ClipboardCheck}
          tone="amber"
          description={`${tuitions.length} total · ${rejectedTuitions} rejected`}
          action={{
            label: "Review tuitions",
            href: "/dashboard/admin/tuitions",
          }}
        />

        <StatCard
          title="Total Stripe Revenue"
          value={currencyFormatter.format(totalRevenue)}
          icon={CircleDollarSign}
          tone="emerald"
          description={`${paidPayments.length} paid ${
            paidPayments.length === 1 ? "checkout" : "checkouts"
          } · lifetime total`}
        />
      </div>
    </div>
  )
}
