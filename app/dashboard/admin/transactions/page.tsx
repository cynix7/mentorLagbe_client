import { CreditCard, Receipt } from "lucide-react"

import { getPayments } from "@/lib/actions/payment"
import { cn } from "@/lib/utils"

interface PaymentRecord {
  _id?: string
  userName?: string | null
  customer_email?: string | null
  role?: string | null
  planName?: string | null
  /** Dollars — written by checkout-verify and the backfill */
  amount?: number | null
  /** Stripe minor units (cents) — fallback when `amount` is missing */
  amount_total?: number | null
  currency?: string | null
  transactionId?: string | null
  payment_intent?: string | null
  payment_date?: string | null
  payment_status?: string | null
}

type NormalizedRole = "student" | "tutor" | "admin" | "unknown"

const ROLE_STYLES: Record<NormalizedRole, string> = {
  student: "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  tutor:
    "border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300",
  admin:
    "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  unknown: "border-border bg-muted text-muted-foreground",
}

function normalizeRole(role?: string | null): NormalizedRole {
  const value = role?.toLowerCase()
  if (value === "student" || value === "tutor" || value === "admin") {
    return value
  }
  return "unknown"
}

function formatAmount(payment: PaymentRecord): string {
  const dollars =
    typeof payment.amount === "number"
      ? payment.amount
      : typeof payment.amount_total === "number"
        ? payment.amount_total / 100
        : null

  if (dollars === null) return "—"

  const currency = (payment.currency ?? "usd").toUpperCase()
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
    }).format(dollars)
  } catch {
    return `${currency} ${dollars.toFixed(2)}`
  }
}

function formatPaymentDate(value?: string | null): string {
  if (!value) return "—"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"
  return date.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}

function rowId(payment: PaymentRecord, index: number): string {
  return payment._id ?? payment.transactionId ?? `payment-${index}`
}

export default async function TransactionsPage() {
  let payments: PaymentRecord[] = []
  let loadError: string | null = null

  try {
    const data = await getPayments()
    payments = Array.isArray(data) ? data : []
  } catch (error) {
    loadError =
      error instanceof Error ? error.message : "Failed to load payments."
  }

  // Newest first — `payment_date` is an ISO string from MongoDB
  const sorted = [...payments].sort((a, b) =>
    (b.payment_date ?? "").localeCompare(a.payment_date ?? "")
  )

  const totalRevenue = sorted.reduce((sum, payment) => {
    const dollars =
      typeof payment.amount === "number"
        ? payment.amount
        : typeof payment.amount_total === "number"
          ? payment.amount_total / 100
          : 0
    return sum + dollars
  }, 0)

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Transactions
        </h1>
        <p className="text-sm text-muted-foreground">
          Every Stripe payment recorded on the platform, newest first.
        </p>
      </div>

      {!loadError && sorted.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">
            <Receipt className="size-3.5" />
            {sorted.length}{" "}
            {sorted.length === 1 ? "transaction" : "transactions"}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            <CreditCard className="size-3.5" />
            {new Intl.NumberFormat("en-US", {
              style: "currency",
              currency: "USD",
            }).format(totalRevenue)}{" "}
            total
          </span>
        </div>
      )}

      {loadError ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-destructive/40 bg-destructive/5 px-6 py-14 text-center">
          <p className="font-semibold">Could not load transactions</p>
          <p className="max-w-md text-sm text-muted-foreground">{loadError}</p>
        </div>
      ) : sorted.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-14 text-center">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <CreditCard className="size-6" />
          </div>
          <p className="font-semibold">No transactions yet</p>
          <p className="max-w-md text-sm text-muted-foreground">
            Payments will appear here as soon as someone completes a Stripe
            checkout.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] text-left text-sm">
              <thead className="border-b border-border bg-muted/50">
                <tr className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  <th className="px-4 py-3">#</th>
                  <th className="px-4 py-3">User Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Plan Name</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Transaction ID</th>
                  <th className="px-4 py-3">Payment Date</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border">
                {sorted.map((payment, index) => {
                  const role = normalizeRole(payment.role)
                  const name = payment.userName ?? "Unknown user"
                  const transactionId =
                    payment.transactionId ?? payment.payment_intent ?? "—"
                  const isPaid =
                    payment.payment_status?.toLowerCase() === "paid"

                  return (
                    <tr
                      key={rowId(payment, index)}
                      className="transition-colors hover:bg-muted/40"
                    >
                      <td className="px-4 py-3 text-xs text-muted-foreground tabular-nums">
                        {index + 1}
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <span
                            className={cn(
                              "flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                              ROLE_STYLES[role]
                            )}
                            aria-hidden="true"
                          >
                            {initials(name) || "?"}
                          </span>
                          <span className="truncate font-medium text-foreground">
                            {name}
                          </span>
                        </div>
                      </td>

                      <td
                        className="max-w-[220px] truncate px-4 py-3 text-xs text-muted-foreground"
                        title={payment.customer_email ?? undefined}
                      >
                        {payment.customer_email ?? "—"}
                      </td>

                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            "inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize",
                            ROLE_STYLES[role]
                          )}
                        >
                          {role === "unknown" ? "—" : role}
                        </span>
                      </td>

                      <td className="px-4 py-3 text-xs whitespace-nowrap text-foreground">
                        {payment.planName ?? "—"}
                      </td>

                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1.5 font-semibold whitespace-nowrap text-foreground tabular-nums">
                          {formatAmount(payment)}
                          {isPaid && (
                            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-px text-[10px] font-semibold text-emerald-700 uppercase dark:text-emerald-300">
                              Paid
                            </span>
                          )}
                        </span>
                      </td>

                      <td
                        className="max-w-[200px] truncate px-4 py-3 font-mono text-xs text-muted-foreground"
                        title={transactionId}
                      >
                        {transactionId}
                      </td>

                      <td className="px-4 py-3 text-xs whitespace-nowrap text-muted-foreground">
                        {formatPaymentDate(payment.payment_date)}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div className="border-t border-border px-4 py-3 text-xs text-muted-foreground">
            Showing {sorted.length}{" "}
            {sorted.length === 1 ? "transaction" : "transactions"}
          </div>
        </div>
      )}
    </div>
  )
}
