"use client"

import { useState, type FormEvent } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowRight, Search } from "lucide-react"

import { Reveal } from "@/components/home/motion"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export function HeroBanner() {
  const router = useRouter()
  const [query, setQuery] = useState("")

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = query.trim()
    router.push(
      trimmed ? `/tuitions?q=${encodeURIComponent(trimmed)}` : "/tuitions"
    )
  }

  return (
    <section className="relative overflow-hidden border-b border-border/70 bg-gradient-to-b from-primary/[0.06] via-background to-background">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:px-8">
        <div className="space-y-6 lg:col-span-6">
          <Reveal>
            <Badge
              variant="outline"
              className="border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary"
            >
              MentorLagbe · Smart Tuition Platform
            </Badge>
          </Reveal>

          <Reveal delayMs={70}>
            <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:leading-[1.1]">
              Find Your Ideal Tutor or{" "}
              <span className="text-primary">Mentorship Batch</span> Today
            </h1>
          </Reveal>

          <Reveal delayMs={130}>
            <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Connect with verified tutors for 1-on-1 home tuition, live online
              sessions, and focused study batches across every subject.
            </p>
          </Reveal>

          <Reveal delayMs={190}>
            <form
              onSubmit={handleSearch}
              className="flex flex-col gap-2.5 sm:flex-row sm:items-center"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search subject, class, or tutor..."
                  aria-label="Search tuitions"
                  className="h-11 rounded-xl pl-10"
                />
              </div>
              <Button
                type="submit"
                size="lg"
                className="h-11 gap-2 rounded-xl px-6 font-semibold"
              >
                Browse Tuitions
                <ArrowRight className="size-4" />
              </Button>
            </form>
          </Reveal>

          <Reveal delayMs={240}>
            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              <Link
                href="/tuitions"
                className="font-semibold text-primary underline-offset-4 hover:underline"
              >
                Explore all active listings &rarr;
              </Link>
              <span>·</span>
              <Link
                href="/sign-up"
                className="font-medium text-foreground underline-offset-4 hover:text-primary hover:underline"
              >
                Join as a Tutor
              </Link>
            </div>
          </Reveal>
        </div>

        <div className="lg:col-span-6">
          <Reveal delayMs={140}>
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-3xl border border-border/85 bg-card shadow-xl shadow-primary/10">
              <Image
                src="/images/hero-banner.jpg"
                alt="Mentor guiding a student during a personalized study session"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
