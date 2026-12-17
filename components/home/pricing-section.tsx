"use client"

import Link from "next/link"
import { ArrowRight, Check, CreditCard } from "lucide-react"

import { Reveal } from "@/components/home/motion"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"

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

export function PricingSection() {
  const { data: session } = authClient.useSession()
  const role = session?.user?.role
  const viewRole: ViewRole =
    role === "tutor" ? "tutor" : role === "student" ? "student" : "guest"

  const PLANS = [
    {
      name: "Free Plan",
      audience: "For Everyone",
      price: "$0",
      period: "/ forever",
      description:
        "Start browsing verified tutors or post your first tuition request at zero cost.",
      popular: false,
      ctaLabel: "Get Started Free",
      ctaHref: viewRole === "guest" ? "/sign-up" : "/tuitions",
      features: FREE_FEATURES[viewRole],
    },
    {
      name: "Pro Plan",
      audience:
        viewRole === "tutor"
          ? "For Tutors"
          : viewRole === "student"
            ? "For Students"
            : "For Active Tutors & Students",
      price: PRO_PRICE[viewRole],
      period: "/ one-time",
      description:
        viewRole === "tutor"
          ? "Post unlimited tuitions and manage your students—pay once, keep Pro forever."
          : viewRole === "student"
            ? "Bookmark and apply without limits—pay once, keep Pro forever."
            : "Unlock unlimited tuitions or bookmarks and priority badges—pay once, keep Pro forever.",
      popular: true,
      ctaLabel: "Get Lifetime Pro",
      ctaHref: "/pricing",
      features: PRO_FEATURES[viewRole],
    },
  ]

  return (
    <section className="border-y border-border/70 bg-muted/25">
      <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold tracking-wider text-primary uppercase">
              One-Time Payment
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Free vs. Pro Plans
            </h2>
            <p className="mt-3 text-sm text-muted-foreground sm:text-base">
              Free to start, pay once for Pro—no subscriptions or recurring
              charges.
            </p>
            {viewRole !== "guest" && (
              <p className="mt-3 text-xs font-medium text-primary">
                Showing benefits for your{" "}
                {viewRole === "tutor" ? "Tutor" : "Student"} account
              </p>
            )}
          </div>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {PLANS.map((plan, idx) => (
            <Reveal key={plan.name} delayMs={idx * 90} className="h-full">
              <div
                className={
                  plan.popular
                    ? "relative flex h-full flex-col justify-between rounded-3xl border-2 border-primary bg-card p-7 shadow-xl shadow-primary/10"
                    : "flex h-full flex-col justify-between rounded-3xl border border-border/85 bg-card p-7 shadow-sm"
                }
              >
                {plan.popular && (
                  <Badge className="absolute -top-3 left-7 bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
                    Lifetime Access
                  </Badge>
                )}

                <div>
                  <p className="text-xs font-semibold text-primary">
                    {plan.audience}
                  </p>
                  <h3 className="mt-1 text-2xl font-bold text-foreground">
                    {plan.name}
                  </h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {plan.description}
                  </p>

                  <div className="mt-6 flex items-baseline gap-1.5 border-b border-border/70 pb-5">
                    <span className="text-4xl font-extrabold text-foreground">
                      {plan.price}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {plan.period}
                    </span>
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
                </div>

                <Button
                  variant={plan.popular ? "default" : "outline"}
                  size="lg"
                  nativeButton={false}
                  className="mt-8 h-11 w-full gap-2 rounded-xl font-semibold"
                  render={<Link href={plan.ctaHref} />}
                >
                  {plan.popular && <CreditCard className="size-4" />}
                  {plan.ctaLabel}
                  {!plan.popular && <ArrowRight className="size-4" />}
                </Button>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
