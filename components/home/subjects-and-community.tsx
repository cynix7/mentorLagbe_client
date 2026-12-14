import Link from "next/link"
import { Atom, Calculator, Code2, Globe2, Star } from "lucide-react"

import { AnimatedCounter, Reveal } from "@/components/home/motion"

const TOP_SUBJECTS = [
  {
    name: "Math",
    detail: "SSC, HSC & Admission",
    icon: Calculator,
  },
  {
    name: "Physics",
    detail: "Concept & Problem Solving",
    icon: Atom,
  },
  {
    name: "Programming",
    detail: "Python, Web & DSA",
    icon: Code2,
  },
  {
    name: "IELTS",
    detail: "Academic & Spoken",
    icon: Globe2,
  },
] as const

const STATS = [
  { label: "Verified Students", value: 4200, suffix: "+" },
  { label: "Verified Tutors", value: 1650, suffix: "+" },
  { label: "Active Batches", value: 920, suffix: "+" },
] as const

const FEEDBACK_CARDS = [
  {
    name: "Farhana Yasmin",
    role: "Guardian · Dhaka",
    quote:
      "Finding a verified HSC Physics mentor took less than a day. My son's confidence improved immediately.",
  },
  {
    name: "Nafis Chowdhury",
    role: "Tutor · BUET",
    quote:
      "Posting my Programming & Math batch was effortless, and verified student inquiries keep everything organized.",
  },
  {
    name: "Tasnim Akter",
    role: "IELTS Student · Online",
    quote:
      "My online IELTS mentor helped me raise my writing and speaking score to Band 7.5 in six weeks.",
  },
] as const

export function SubjectsAndCommunity() {
  return (
    <section className="border-t border-border/70 bg-muted/25">
      <div className="mx-auto max-w-7xl space-y-14 px-4 py-16 sm:px-6 lg:px-8">
        <div>
          <Reveal>
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold tracking-wider text-primary uppercase">
                  Top Subjects &amp; Platform Stats
                </p>
                <h2 className="mt-1.5 text-3xl font-bold tracking-tight text-foreground">
                  Popular Subjects &amp; Verified Community
                </h2>
              </div>
              <Link
                href="/tuitions"
                className="text-sm font-semibold text-primary underline-offset-4 hover:underline"
              >
                Explore all subjects &rarr;
              </Link>
            </div>
          </Reveal>

          <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {TOP_SUBJECTS.map((subject, idx) => {
              const Icon = subject.icon
              return (
                <Reveal key={subject.name} delayMs={idx * 60}>
                  <Link
                    href={`/tuitions?q=${encodeURIComponent(subject.name)}`}
                    className="group flex items-center gap-3.5 rounded-2xl border border-border/85 bg-card p-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/45 hover:shadow-md"
                  >
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                      <Icon className="size-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-foreground">
                        {subject.name}
                      </h3>
                      <p className="truncate text-xs text-muted-foreground">
                        {subject.detail}
                      </p>
                    </div>
                  </Link>
                </Reveal>
              )
            })}
          </div>

          <Reveal delayMs={120}>
            <div className="mt-8 grid grid-cols-1 gap-4 rounded-2xl border border-primary/20 bg-gradient-to-r from-indigo-600/10 via-primary/5 to-violet-600/10 p-6 sm:grid-cols-3">
              {STATS.map((stat) => (
                <div key={stat.label} className="text-center">
                  <p className="text-3xl font-extrabold text-primary">
                    <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                  </p>
                  <p className="mt-1 text-sm font-medium text-muted-foreground">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {FEEDBACK_CARDS.map((item, idx) => (
            <Reveal key={item.name} delayMs={idx * 80} className="h-full">
              <figure className="flex h-full flex-col justify-between rounded-2xl border border-border/85 bg-card p-6 shadow-sm">
                <div>
                  <div className="flex items-center gap-0.5 text-amber-500">
                    {Array.from({ length: 5 }).map((_, starIdx) => (
                      <Star
                        key={starIdx}
                        className="size-4 fill-current"
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <blockquote className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    &ldquo;{item.quote}&rdquo;
                  </blockquote>
                </div>
                <figcaption className="mt-5 border-t border-border/70 pt-3">
                  <p className="text-sm font-bold text-foreground">
                    {item.name}
                  </p>
                  <p className="text-xs text-muted-foreground">{item.role}</p>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
