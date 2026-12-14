import type { Metadata } from "next"

import { TuitionsBrowser } from "@/components/tuitions/tuitions-browser"

export const metadata: Metadata = {
  title: "Browse Tuitions | MentorLagbe",
  description:
    "Explore approved and active tuition listings by subject, class level, and mode on MentorLagbe.",
}

export default async function TuitionsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const resolvedSearchParams = await searchParams
  const initialQuery = resolvedSearchParams.q ?? ""

  return <TuitionsBrowser initialQuery={initialQuery} />
}
