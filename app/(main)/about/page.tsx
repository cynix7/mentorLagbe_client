import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  ClipboardPlus,
  GraduationCap,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react"

import { HowItWorks } from "@/components/home/how-it-works"
import { Reveal } from "@/components/home/motion"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "About | MentorLagbe",
  description:
    "Learn how MentorLagbe connects students with verified tutors across Bangladesh — admin-reviewed tuition listings, smart search, and direct applications.",
}

const PILLARS = [
  {
    icon: ShieldCheck,
    title: "Reviewed by humans",
    description:
      "Every tuition listing passes through our admin team before students see it — no unverified ads, no ghost tutors.",
  },
  {
    icon: Search,
    title: "Search that works",
    description:
      "Filter approved tuitions by subject, class level, mode (Online / Offline / Home Tuition), and monthly fee to find your fit fast.",
  },
  {
    icon: Users,
    title: "Apply directly",
    description:
      "Students apply straight from the listing, and tutors manage every applicant from one dashboard — no endless messaging.",
  },
  {
    icon: Sparkles,
    title: "Fair, one-time pricing",
    description:
      "Start free. Upgrade to Pro once for lifetime access — no subscriptions, no renewals, for both tutors and students.",
  },
] as const

const FOR_TUTORS = [
  "Publish tuition batches with schedule, mode, and fee",
  "Free plan allows up to 2 listings — Pro removes the cap",
  "Manage applicants, edit listings, and track status in your dashboard",
  "Build a trusted profile with your qualifications and bio",
]

const FOR_STUDENTS = [
  "Browse only approved and active tuition listings",
  "Compare tutors by subject, location, mode, and fee",
  "Apply to batches directly and track your applications",
  "Bookmark favorites and unlock unlimited applies with Pro",
]

export default function AboutPage() {
  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="border-b border-border/70 bg-gradient-to-b from-primary/[0.06] via-background to-background">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <Reveal className="max-w-3xl">
            <Badge
              variant="outline"
              className="border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary"
            >
              About MentorLagbe
            </Badge>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:leading-[1.1]">
              Finding a great tutor shouldn&apos;t be{" "}
              <span className="text-primary">a gamble</span>
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              MentorLagbe brings students and verified tutors together in one
              place — every listing is reviewed by our team, so you can choose
              with confidence.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Our Story */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <Reveal>
            <p className="text-xs font-semibold tracking-wider text-primary uppercase">
              Our Story
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Built for the way Bangladesh learns
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Finding a trusted tutor usually means word-of-mouth, Facebook
              groups, and endless messaging — with no real way to verify who is
              actually good. MentorLagbe replaces that chaos with a curated
              marketplace: tutors publish their batches, our admin team reviews
              every listing, and students compare real options side by side.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Whether you need 1-on-1 home tuition in Dhanmondi, a live online
              batch, or a focused group class — from search to application to
              schedule, it all happens in one place.
            </p>
          </Reveal>

          <Reveal delayMs={100}>
            <div className="rounded-2xl border border-border/85 bg-card p-6 shadow-sm">
              <h3 className="text-base font-bold text-foreground">
                What we stand for
              </h3>
              <ul className="mt-4 space-y-4">
                {[
                  {
                    icon: BadgeCheck,
                    text: "Verified profiles — tutors present real qualifications, not anonymous ads.",
                  },
                  {
                    icon: ShieldCheck,
                    text: "Quality control — admins approve listings before they go live.",
                  },
                  {
                    icon: Users,
                    text: "Built for both sides — dashboards tailored for tutors, students, and admins.",
                  },
                ].map((item) => {
                  const Icon = item.icon
                  return (
                    <li key={item.text} className="flex items-start gap-3">
                      <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Icon className="size-4" />
                      </span>
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {item.text}
                      </p>
                    </li>
                  )
                })}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Pillars */}
      <section className="border-y border-border/70 bg-muted/30">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <Reveal>
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold tracking-wider text-primary uppercase">
                Why MentorLagbe
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                A simpler, safer way to choose a tutor
              </h2>
            </div>
          </Reveal>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PILLARS.map((item, idx) => {
              const Icon = item.icon
              return (
                <Reveal key={item.title} delayMs={idx * 75} className="h-full">
                  <div className="flex h-full flex-col rounded-2xl border border-border/85 bg-card p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-md">
                    <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Icon className="size-5" />
                    </div>
                    <h3 className="mt-4 text-base font-bold text-foreground">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {item.description}
                    </p>
                  </div>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      {/* Who it's for */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold tracking-wider text-primary uppercase">
              Who it&apos;s for
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Two sides, one platform
            </h2>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {[
            {
              icon: ClipboardPlus,
              eyebrow: "For Tutors",
              title: "Turn your expertise into steady batches",
              points: FOR_TUTORS,
            },
            {
              icon: GraduationCap,
              eyebrow: "For Students",
              title: "Find the right mentor, faster",
              points: FOR_STUDENTS,
            },
          ].map((card, idx) => {
            const Icon = card.icon
            return (
              <Reveal key={card.eyebrow} delayMs={idx * 75} className="h-full">
                <div className="flex h-full flex-col rounded-2xl border border-border/85 bg-card p-6 shadow-sm">
                  <div className="flex items-center gap-3">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Icon className="size-5" />
                    </span>
                    <p className="text-xs font-semibold text-primary">
                      {card.eyebrow}
                    </p>
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-foreground">
                    {card.title}
                  </h3>
                  <ul className="mt-4 space-y-2.5">
                    {card.points.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-2.5 text-sm text-muted-foreground"
                      >
                        <BadgeCheck className="mt-0.5 size-4 shrink-0 text-primary" />
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            )
          })}
        </div>
      </section>

      {/* How it works (shared with the homepage) */}
      <div className="border-t border-border/70 bg-muted/30">
        <HowItWorks />
      </div>

      {/* CTA */}
      <section className="border-t border-border/70 bg-gradient-to-b from-background to-primary/[0.06]">
        <div className="mx-auto max-w-7xl px-4 py-14 text-center sm:px-6 lg:px-8">
          <Reveal>
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Ready to find your match?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground sm:text-base">
              Create a free account in minutes — post your first batch as a
              tutor, or start browsing verified tuitions as a student.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Button nativeButton={false} render={<Link href="/sign-up" />}>
                Get Started Free
                <ArrowRight />
              </Button>
              <Button
                variant="outline"
                nativeButton={false}
                render={<Link href="/tuitions" />}
              >
                Browse Tuitions
              </Button>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  )
}
