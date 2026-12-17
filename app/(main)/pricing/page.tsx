import Link from "next/link"
import { headers } from "next/headers"
import { ArrowRight, Check, Lock, ShieldCheck } from "lucide-react"

import { auth } from "@/lib/auth"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { PayButton } from "./pay-button"

type ViewRole = "tutor" | "student" | "guest"

const FREE_FEATURES: Record<ViewRole, string[]> = {
  tutor: [
    "Post up to 2 tuition listings",
    "Browse all approved & active tuitions",
    "Manage applicants in your dashboard",
    "Standard profile verification",
  ],
  student: [
    "Bookmark up to 5 tuitions",
    "Browse all approved & active tuitions",
    "Apply to up to 5 batches per month",
    "Standard profile verification",
  ],
  guest: [
    "Tutors: post up to 2 tuition listings",
    "Students: bookmark up to 5 tuitions",
    "Browse all approved & active tuitions",
    "Standard profile verification",
  ],
}

const PRO_FEATURES: Record<ViewRole, string[]> = {
  tutor: [
    "Post unlimited tuition listings",
    "Manage applicants & schedules in one dashboard",
    "Priority Pro badge on your profile",
    "Lifetime access—no renewals, ever",
  ],
  student: [
    "Bookmark unlimited tuitions",
    "Apply to unlimited batches",
    "Direct contact with verified tutors",
    "Lifetime access—no renewals, ever",
  ],
  guest: [
    "Tutors: post unlimited tuitions",
    "Students: bookmark unlimited tuitions",
    "Priority Pro badge & instant alerts",
    "Lifetime access—no renewals, ever",
  ],
}

const PRO_PRICE: Record<ViewRole, string> = {
  tutor: "$15",
  student: "$10",
  guest: "$10–$15",
}

const PAYMENT_METHODS = ["Visa", "Mastercard", "Amex", "bKash"] as const

export default async function PricingPage({
  searchParams,
}: {
  searchParams: Promise<{ canceled?: string }>
}) {
  const { canceled } = await searchParams

  const session = await auth.api.getSession({
    headers: await headers(),
  })
  const role = session?.user?.role
  const viewRole: ViewRole =
    role === "tutor" ? "tutor" : role === "student" ? "student" : "guest"

  const plans = [
    {
      key: "free",
      audience: "For Everyone",
      name: "Free Plan",
      price: "$0",
      period: "forever",
      popular: false,
      description:
        "Start browsing verified tutors or post your first tuition request at zero cost.",
      features: FREE_FEATURES[viewRole],
    },
    {
      key: "pro",
      audience:
        viewRole === "tutor"
          ? "For Tutors"
          : viewRole === "student"
            ? "For Students"
            : "For Active Tutors & Students",
      name: "Pro Plan",
      price: PRO_PRICE[viewRole],
      period: "one-time",
      popular: true,
      description:
        viewRole === "tutor"
          ? "Post unlimited tuitions and manage your students—pay once, keep Pro forever."
          : viewRole === "student"
            ? "Bookmark and apply without limits—pay once, keep Pro forever."
            : "Unlock unlimited tuitions or bookmarks and priority badges—pay once, keep Pro forever.",
      features: PRO_FEATURES[viewRole],
    },
  ]

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-semibold tracking-wider text-primary uppercase">
          One-Time Payment
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Pay Once, Keep Pro for Life
        </h1>
        <p className="mt-3 text-sm text-muted-foreground sm:text-base">
          No subscriptions and no recurring charges—one payment, lifetime
          access.
        </p>
        {viewRole !== "guest" && (
          <p className="mt-3 text-xs font-medium text-primary">
            Showing benefits for your{" "}
            {viewRole === "tutor" ? "Tutor" : "Student"} account
          </p>
        )}
      </div>

      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
        {plans.map((plan) => (
          <section
            key={plan.key}
            className={cn(
              "relative flex flex-col rounded-3xl bg-card p-7",
              plan.popular
                ? "border-2 border-primary shadow-xl shadow-primary/10"
                : "border border-border/85 shadow-sm"
            )}
          >
            {plan.popular && (
              <Badge className="absolute -top-3 left-7 bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
                Lifetime Access
              </Badge>
            )}

            <p className="text-xs font-semibold text-primary">
              {plan.audience}
            </p>
            <h2 className="mt-1 text-2xl font-bold text-foreground">
              {plan.name}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {plan.description}
            </p>

            <div className="mt-6 flex flex-wrap items-baseline gap-x-1.5 gap-y-1 border-b border-border/70 pb-5">
              <span className="text-4xl font-extrabold text-foreground">
                {plan.price}
              </span>
              <span className="text-sm text-muted-foreground">
                / {plan.period}
              </span>
              {plan.popular && (
                <span className="ml-auto text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  Lifetime access
                </span>
              )}
            </div>

            <ul className="mt-5 space-y-3">
              {plan.features.map((feature) => (
                <li
                  key={feature}
                  className="flex items-start gap-2.5 text-sm text-foreground/90"
                >
                  <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>

            <div className="mt-auto pt-6">
              {plan.popular ? (
                <form action="/api/checkout_sessions" method="POST">
                  <PayButton label={`Pay ${plan.price} with Stripe`} />
                </form>
              ) : (
                <Button
                  variant="outline"
                  size="lg"
                  nativeButton={false}
                  className="h-12 w-full gap-2 rounded-xl font-semibold"
                  render={
                    <Link
                      href={viewRole === "guest" ? "/sign-up" : "/tuitions"}
                    />
                  }
                >
                  Get Started Free
                  <ArrowRight className="size-4" />
                </Button>
              )}
              <p className="mt-2.5 text-center text-xs text-muted-foreground">
                {plan.popular
                  ? "Single payment—no renewals or hidden charges."
                  : "No credit card required."}
              </p>
            </div>
          </section>
        ))}
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-border/80 bg-muted/30 p-4">
          <p className="flex items-center gap-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            <ShieldCheck className="size-3.5 text-emerald-600 dark:text-emerald-400" />
            Secure payment
          </p>
          <p className="mt-1.5 text-sm text-muted-foreground">
            You will be redirected to Stripe&apos;s hosted checkout page to
            complete this payment. Card details are never stored on our servers.
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {PAYMENT_METHODS.map((method) => (
              <span
                key={method}
                className="rounded-md border border-border bg-background px-2 py-0.5 text-[11px] font-medium text-muted-foreground"
              >
                {method}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-border/80 bg-muted/30 p-4">
          <p className="flex items-center gap-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            <Lock className="size-3.5 text-primary" />
            One-time billing
          </p>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Pay once and Pro is yours for life—no automatic renewals, cancel
            anytime there&apos;s nothing to cancel. Your plan follows your role:{" "}
            <span className="font-medium text-foreground">tutors $15</span> and{" "}
            <span className="font-medium text-foreground">students $10</span>.
          </p>
        </div>
      </div>
    </div>
  )
}
