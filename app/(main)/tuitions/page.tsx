import type { Metadata } from "next"

import { TuitionsBrowser } from "@/components/tuitions/tuitions-browser"
import { getTuitions } from "@/lib/api/tuitions"

export const metadata: Metadata = {
  title: "Browse Tuitions | MentorLagbe",
  description:
    "Explore approved and active tuition listings by subject, class level, and mode on MentorLagbe.",
}

export default async function TuitionsPage({searchParams}: { searchParams: Promise<{ [key: string]: string | undefined }> }) {
  const resolvedSearchParams = await searchParams
  const urlSearchParams = new URLSearchParams(resolvedSearchParams as Record<string, string>)
  const query = urlSearchParams.toString()

  const tuitions=await getTuitions(query);


  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">Browse Tuitions</h1>
      <TuitionsBrowser tuitions={tuitions} />
    </div>
  )
}
