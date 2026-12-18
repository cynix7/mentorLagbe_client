import Link from "next/link"
import { redirect } from "next/navigation"
import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Crown,
  Home,
  Mail,
  Receipt,
  ShieldCheck,
  Sparkles,
  type LucideIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { checkoutVerify } from "@/lib/actions/payment"
import { getSession } from "@/lib/core/server"
import { stripe } from "@/lib/stripe"

const SUPPORT_EMAIL = "support@mentorlagbe.com"

const PLAN_LABELS: Record<string, string> = {
  price_1UnZBcPj0JUMqM2p67nq37Qg: "MentorLagbe Pro — Tutor",
  price_1UnZDWPj0JUMqM2pEUtOe7kN: "MentorLagbe Pro — Student",
}

function DetailRow({
  icon: Icon,
  label,
  value,
  mono = false,
}: {
  icon: LucideIcon
  label: string
  value: string
  mono?: boolean
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <dt className="flex shrink-0 items-center gap-2 text-muted-foreground">
        <Icon className="size-4" />
        {label}
      </dt>
      <dd
        className={
          mono
            ? "min-w-0 text-right font-mono text-xs break-all text-foreground"
            : "min-w-0 text-right font-medium break-words text-foreground"
        }
      >
        {value}
      </dd>
    </div>
  )
}

export default async function Success({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>
}) {
  const { session_id } = await searchParams

  // No checkout reference → there is nothing to show here
  if (!session_id) redirect("/pricing")

  const checkoutSession = await stripe.checkout.sessions
    .retrieve(session_id, {
      expand: ["line_items", "payment_intent"],
    })
    .catch((error) => {
      console.error("Failed to load checkout session:", error)
      return null
    })

  // Invalid or unknown session id → send the user back to pricing
  if (!checkoutSession) redirect("/pricing")

  const {
    status,
    payment_status,
    customer_email,
    payment_intent,
    customer_details,
    amount_total,
    currency,
    created,
    line_items,
  } = checkoutSession

  // Unfinished checkout → let the user try again
  if (status === "open") redirect("/pricing")

  const lineItem = line_items?.data?.[0]
  const price = lineItem?.price
  const planLabel =
    (price && typeof price === "object" ? PLAN_LABELS[price.id] : undefined) ??
    lineItem?.description ??
    "MentorLagbe Pro"

  const amountLabel =
    typeof amount_total === "number"
      ? new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: (currency ?? "usd").toUpperCase(),
        }).format(amount_total / 100)
      : "—"

  const email = customer_details?.email ?? customer_email ?? "your email"
  const paymentId =
    typeof payment_intent === "string"
      ? payment_intent
      : (payment_intent?.id ?? session_id)
  const paidOn = `${new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(new Date(created * 1000))} UTC`

  const authSession = await getSession()
  const role = authSession?.user?.role
  const dashboardHref = role ? `/dashboard/${role}` : "/"

  if (status === "complete" && payment_status === "paid") {
    let verification: { success?: boolean; message?: string } | null = null
    try {
      verification = await checkoutVerify(session_id)
    } catch (error) {
      console.error("Checkout verification failed:", error)
    }

    if (!verification?.success) {
      return (
        <div className="mx-auto w-full max-w-xl px-4 py-12 sm:px-6">
          <section className="overflow-hidden rounded-3xl border border-border/80 bg-card shadow-xl shadow-amber-500/5">
            <div className="border-b border-border/70 bg-gradient-to-b from-amber-500/10 to-transparent px-6 py-10 text-center sm:px-10">
              <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-amber-500/15 ring-8 ring-amber-500/5">
                <AlertTriangle className="size-8 text-amber-600 dark:text-amber-400" />
              </div>
              <h1 className="mt-5 text-2xl font-bold tracking-tight text-foreground">
                Payment received
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                We couldn&apos;t activate your Pro plan automatically. You
                won&apos;t be charged twice—our team will finish the setup for
                you.
              </p>
              <Badge
                variant="outline"
                className="mt-4 border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300"
              >
                Activation pending
              </Badge>
            </div>

            <div className="px-6 py-6 sm:px-10">
              <dl className="divide-y divide-border/70 text-sm">
                <DetailRow icon={Crown} label="Plan" value={planLabel} />
                <DetailRow
                  icon={Sparkles}
                  label="Amount paid"
                  value={amountLabel}
                />
                <DetailRow icon={Mail} label="Email" value={email} />
                <DetailRow
                  icon={Receipt}
                  label="Payment ID"
                  value={paymentId}
                  mono
                />
              </dl>

              <p className="mt-4 rounded-xl border border-border/70 bg-muted/30 px-4 py-3 text-xs text-muted-foreground">
                {verification?.message
                  ? `Details: ${verification.message}. `
                  : ""}
                Please contact{" "}
                <a
                  href={`mailto:${SUPPORT_EMAIL}`}
                  className="font-medium text-primary hover:underline"
                >
                  {SUPPORT_EMAIL}
                </a>{" "}
                with your payment ID and we&apos;ll activate Pro right away.
              </p>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <Button
                  size="lg"
                  nativeButton={false}
                  className="h-11 flex-1 gap-2 rounded-xl font-semibold"
                  render={<Link href="/pricing" />}
                >
                  Try again
                  <ArrowRight className="size-4" />
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  nativeButton={false}
                  className="h-11 flex-1 gap-2 rounded-xl font-semibold"
                  render={<Link href={dashboardHref} />}
                >
                  Go to dashboard
                </Button>
              </div>
            </div>
          </section>
        </div>
      )
    }

    return (
      <div className="mx-auto w-full max-w-xl px-4 py-12 sm:px-6">
        <section className="overflow-hidden rounded-3xl border border-border/80 bg-card shadow-xl shadow-emerald-500/5">
          <div className="border-b border-border/70 bg-gradient-to-b from-emerald-500/10 to-transparent px-6 py-10 text-center sm:px-10">
            <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-emerald-500/15 ring-8 ring-emerald-500/5">
              <CheckCircle2 className="size-9 text-emerald-600 dark:text-emerald-400" />
            </div>
            <h1 className="mt-5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Payment successful
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Your Pro plan is active—pay once, keep it for life. No renewals,
              no hidden charges.
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <Badge className="gap-1 bg-primary px-3 py-1 text-primary-foreground">
                <Crown className="size-3" />
                Pro member
              </Badge>
              <Badge variant="outline" className="px-3 py-1">
                Lifetime access
              </Badge>
            </div>
          </div>

          <div className="px-6 py-6 sm:px-10">
            <div className="flex items-center justify-between gap-4 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 px-5 py-4">
              <div>
                <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Amount paid
                </p>
                <p className="mt-1 text-3xl font-extrabold tracking-tight text-foreground">
                  {amountLabel}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                <ShieldCheck className="size-3.5" />
                Paid
              </span>
            </div>

            <dl className="mt-5 divide-y divide-border/70 text-sm">
              <DetailRow icon={Sparkles} label="Plan" value={planLabel} />
              <DetailRow icon={Mail} label="Email" value={email} />
              <DetailRow icon={CalendarDays} label="Paid on" value={paidOn} />
              <DetailRow
                icon={Receipt}
                label="Payment ID"
                value={paymentId}
                mono
              />
            </dl>

            <p className="mt-4 rounded-xl border border-border/70 bg-muted/30 px-4 py-3 text-xs text-muted-foreground">
              Keep your payment ID for your records. Need help? Email{" "}
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="font-medium text-primary hover:underline"
              >
                {SUPPORT_EMAIL}
              </a>
              .
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Button
                size="lg"
                nativeButton={false}
                className="h-11 flex-1 gap-2 rounded-xl font-semibold"
                render={<Link href="/tuitions" />}
              >
                Browse Tuitions
                <ArrowRight className="size-4" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                nativeButton={false}
                className="h-11 flex-1 gap-2 rounded-xl font-semibold"
                render={<Link href={dashboardHref} />}
              >
                {role ? (
                  <>
                    Go to dashboard
                    <ArrowRight className="size-4" />
                  </>
                ) : (
                  <>
                    Back to Home
                    <Home className="size-4" />
                  </>
                )}
              </Button>
            </div>
          </div>
        </section>
      </div>
    )
  }

  // Anything else (expired, complete-but-unpaid, ...) → back to pricing
  redirect("/pricing")
}
