import Link from "next/link"
import { ArrowRight, Check, CreditCard } from "lucide-react"

import { Reveal } from "@/components/home/motion"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

const PLANS = [
  {
    name: "Free Plan",
    audience: "For Students & New Tutors",
    price: "৳0",
    period: "/ forever",
    description:
      "Start browsing verified tutors or post your first tuition request at zero cost.",
    popular: false,
    ctaLabel: "Get Started Free",
    ctaHref: "/sign-up",
    features: [
      "Browse all approved & active tuitions",
      "Post student tuition requirements",
      "Apply to up to 5 batches per month",
      "Standard profile verification",
    ],
  },
  {
    name: "Pro Plan",
    audience: "For Active Tutors & Students",
    price: "৳490",
    period: "/ month",
    description:
      "Unlock unlimited applications, priority tutor badges, and instant batch matching.",
    popular: true,
    ctaLabel: "Subscribe with Stripe",
    ctaHref: "/pricing",
    features: [
      "Unlimited tuition & batch applications",
      "Priority Pro badge in search results",
      "Instant alerts for newly approved tuitions",
      "Dedicated student & tutor support",
    ],
  },
] as const

export function PricingSection() {
  return (
    <section className="border-y border-border/70 bg-muted/25">
      <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold tracking-wider text-primary uppercase">
              Pricing &amp; Subscription
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Free vs. Pro Plans
            </h2>
            <p className="mt-3 text-sm text-muted-foreground sm:text-base">
              Simple plans for both Tutors and Students—upgrade anytime with
              Stripe.
            </p>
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
                    Recommended Pro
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
