import { BookCheck, ClipboardPlus, Search, UserCheck } from "lucide-react"

import { Reveal } from "@/components/home/motion"

const WORKFLOW_STEPS = [
  {
    step: "01",
    role: "For Tutors",
    title: "Post a Tuition Batch",
    description:
      "Tutors create a profile and publish subject batches with schedule, mode (Online/Offline), and monthly fee.",
    icon: ClipboardPlus,
  },
  {
    step: "02",
    role: "Quality Check",
    title: "Admin Reviews & Approves",
    description:
      "Our team verifies tutor credentials and approves active listings so students only see trusted mentors.",
    icon: UserCheck,
  },
  {
    step: "03",
    role: "For Students",
    title: "Search & Compare Tuitions",
    description:
      "Students filter approved tuitions by subject, class level, mode, and monthly fee to find their ideal fit.",
    icon: Search,
  },
  {
    step: "04",
    role: "Get Started",
    title: "Enroll & Start Learning",
    description:
      "Apply directly from the listing details and begin your personalized 1-on-1 or batch sessions.",
    icon: BookCheck,
  },
] as const

export function HowItWorks() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <Reveal>
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-wider text-primary uppercase">
            Simple 4-Step Workflow
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            How MentorLagbe Works
          </h2>
          <p className="mt-3 text-sm text-muted-foreground sm:text-base">
            Whether you are a student looking for a mentor or a tutor posting a
            new batch, getting started takes minutes.
          </p>
        </div>
      </Reveal>

      <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {WORKFLOW_STEPS.map((item, idx) => {
          const Icon = item.icon
          return (
            <Reveal key={item.step} delayMs={idx * 75} className="h-full">
              <div className="flex h-full flex-col rounded-2xl border border-border/85 bg-card p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-md">
                <div className="flex items-center justify-between">
                  <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="size-5" />
                  </div>
                  <span className="text-2xl font-extrabold text-primary/25">
                    {item.step}
                  </span>
                </div>
                <p className="mt-4 text-xs font-semibold text-primary">
                  {item.role}
                </p>
                <h3 className="mt-1 text-base font-bold text-foreground">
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
    </section>
  )
}
