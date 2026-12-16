const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000"

export interface ApiTuition {
  _id?: string | { $oid?: string }
  id?: string
  tuitionCode?: string
  title?: string
  subject?: string
  classLevel?: string
  mode?: string
  monthlyFee?: number
  salary?: number
  salaryLabel?: string
  daysPerWeek?: number
  schedule?: string
  location?: string
  description?: string
  bannerImage?: string
  tutorId?: string
  tutorName?: string
  tutorEmail?: string
  tutorImage?: string
  tutorAvatar?: string
  tutorBio?: string
  tutorQualification?: string
  preferredTutor?: string
  studentGender?: string
  applicantsCount?: number
  postedAgo?: string
  approvalStatus?: string
  activeStatus?: string | boolean
  isActive?: boolean
  status?: string
  createdAt?: string
}

export function resolveTuitionId(item: ApiTuition): string | null {
  if (typeof item._id === "string" && item._id.trim()) return item._id
  if (
    item._id &&
    typeof item._id === "object" &&
    "$oid" in item._id &&
    typeof item._id.$oid === "string" &&
    item._id.$oid.trim()
  ) {
    return item._id.$oid
  }
  if (typeof item.id === "string" && item.id.trim()) return item.id
  return null
}

function extractTuitionList(data: unknown): ApiTuition[] {
  if (Array.isArray(data)) return data as ApiTuition[]
  if (data && typeof data === "object") {
    const obj = data as { tuitions?: unknown; data?: unknown }
    if (Array.isArray(obj.tuitions)) return obj.tuitions as ApiTuition[]
    if (Array.isArray(obj.data)) return obj.data as ApiTuition[]
  }
  return []
}

function extractSingleTuition(data: unknown): ApiTuition | null {
  if (!data || typeof data !== "object" || Array.isArray(data)) return null
  const obj = data as {
    tuition?: unknown
    data?: unknown
    _id?: unknown
    id?: unknown
    title?: unknown
  }
  if (obj.tuition && typeof obj.tuition === "object") {
    return obj.tuition as ApiTuition
  }
  if (obj.data && typeof obj.data === "object" && !Array.isArray(obj.data)) {
    return obj.data as ApiTuition
  }
  if (obj._id || obj.id || obj.title) {
    return data as ApiTuition
  }
  return null
}

export const getTuitions = async (query: string = "") => {
  try {
    const url = query ? `${BASE_URL}/tuitions?${query}` : `${BASE_URL}/tuitions`
    const response = await fetch(url, { cache: "no-store" })
    return await response.json()
  } catch (error) {
    console.error("Error fetching tuitions:", error)
    throw error
  }
}

export const getTuitionById = async (
  id: string
): Promise<ApiTuition | null> => {
  try {
    const response = await fetch(
      `${BASE_URL}/tuitions/${encodeURIComponent(id)}`,
      { cache: "no-store" }
    )

    if (response.ok) {
      const data = await response.json().catch(() => null)
      const single = extractSingleTuition(data)
      if (single) return single
    }

    const listData = await getTuitions()
    const items = extractTuitionList(listData)
    return (
      items.find((item) => resolveTuitionId(item) === id || item.id === id) ??
      null
    )
  } catch (error) {
    console.error("Error fetching tuition details:", error)
    return null
  }
}
