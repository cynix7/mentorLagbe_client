import { NextRequest, NextResponse } from "next/server"

import {
  filterDemoTuitions,
  getApprovedActiveTuitions,
  getAvailableSubjects,
  type TuitionSortOption,
} from "@/lib/demo-tuitions"

const VALID_SORTS: TuitionSortOption[] = [
  "newest",
  "salary-desc",
  "salary-asc",
  "urgent",
]

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const mode = searchParams.get("mode")
  const subject = searchParams.get("subject")
  const query = searchParams.get("q")

  const rawMinSalary = searchParams.get("minSalary")
  const parsedMinSalary = rawMinSalary
    ? Number.parseInt(rawMinSalary, 10)
    : undefined
  const minSalary =
    typeof parsedMinSalary === "number" && Number.isFinite(parsedMinSalary)
      ? parsedMinSalary
      : undefined

  const rawSort = searchParams.get("sort") as TuitionSortOption | null
  const sort: TuitionSortOption =
    rawSort && VALID_SORTS.includes(rawSort) ? rawSort : "newest"

  const rawLimit = searchParams.get("limit")
  const parsedLimit = rawLimit ? Number.parseInt(rawLimit, 10) : undefined
  const limit = Number.isFinite(parsedLimit) ? parsedLimit : undefined

  const approvedActiveCount = getApprovedActiveTuitions().length
  const tuitions = filterDemoTuitions({
    mode,
    subject,
    minSalary,
    query,
    sort,
    limit,
  })

  return NextResponse.json({
    source: "demo",
    totalAvailable: approvedActiveCount,
    count: tuitions.length,
    subjects: getAvailableSubjects(),
    tuitions,
  })
}
