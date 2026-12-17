import { Check, Lock, ShieldCheck } from "lucide-react"

import { Badge } from "@/components/ui/badge"

import { PayButton } from "./pay-button"

const PRO_FEATURES = [
  "Unlimited tuition & batch applications",
  "Priority Pro badge in search results",
  "Instant alerts for newly approved tuitions",
  "Dedicated student & tutor support",
] as const

const PAYMENT_METHODS = ["Visa", "Mastercard", "Amex", "bKash"] as const

export default async function PricingPage( {searchParams}: { searchParams: Promise<{canceled?:string}> }) {

const{ canceled } =await searchParams ;


  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-semibold tracking-wider text-primary uppercase">
          Pricing &amp; Subscription
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Upgrade to Pro
        </h1>
        <p className="mt-3 text-sm text-muted-foreground sm:text-base">
          One simple plan for Tutors and Students—cancel anytime.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
        <section className="relative flex flex-col rounded-3xl border-2 border-primary bg-card p-7 shadow-xl shadow-primary/10">
          <Badge className="absolute -top-3 left-7 bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
            Recommended Pro
          </Badge>

          <p className="text-xs font-semibold text-primary">
            For Active Tutors &amp; Students
          </p>
          <h2 className="mt-1 text-2xl font-bold text-foreground">Pro Plan</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Unlock unlimited applications, priority tutor badges, and instant
            batch matching.
          </p>

          <div className="mt-6 flex items-baseline gap-1.5 border-b border-border/70 pb-5">
            <span className="text-4xl font-extrabold text-foreground">
              ৳490
            </span>
            <span className="text-sm text-muted-foreground">/ month</span>
          </div>

          <ul className="mt-5 space-y-3">
            {PRO_FEATURES.map((feature) => (
              <li
                key={feature}
                className="flex items-start gap-2.5 text-sm text-foreground/90"
              >
                <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="flex flex-col rounded-3xl border border-border/85 bg-card p-7 shadow-sm">
          <h2 className="text-lg font-bold text-foreground">
            Payment Information
          </h2>

          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Plan</dt>
              <dd className="font-medium text-foreground">
                Pro Plan (Monthly)
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Price</dt>
              <dd className="font-medium text-foreground">৳490.00</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Billing cycle</dt>
              <dd className="font-medium text-foreground">
                Every month, until cancelled
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-border/70 pt-3">
              <dt className="font-semibold text-foreground">Total due today</dt>
              <dd className="text-lg font-bold text-foreground">৳490.00</dd>
            </div>
          </dl>

          <div className="mt-6 space-y-4">
            <div className="rounded-xl border border-border/80 bg-muted/30 p-3.5">
              <p className="flex items-center gap-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                <ShieldCheck className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                Secure payment
              </p>
              <p className="mt-1.5 text-sm text-muted-foreground">
                You will be redirected to Stripe&apos;s hosted checkout page to
                complete this payment. Card details are never stored on our
                servers.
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

            
            <form action="/api/checkout_sessions" method="POST">
      <section>
        <button type="submit" role="link">
          <PayButton />
        </button>
      </section>
    </form>

            <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
              <Lock className="size-3" />
              Cancel anytime—no hidden charges.
            </p>
          </div>
        </section>
      </div>
    </div>
  )
}
