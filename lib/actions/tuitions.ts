const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000"

interface FormValues {
  title: string
  subject: string
  classLevel: string
  mode: string
  location: string
  monthlyFee: number
  daysPerWeek: number
  description: string
  bannerImage: string
  activeStatus?: "active" | "closed"
  approvalStatus?: "pending" | "approved" | "rejected"
  tutorId?: string
  tutorName?: string
  tutorEmail?: string
}

async function parseActionResponse(
  response: Response,
  fallbackMessage: string
) {
  const text = await response.text()
  let data: { message?: string; error?: string } | null = null
  if (text) {
    try {
      data = JSON.parse(text) as { message?: string; error?: string }
    } catch {
      data = null
    }
  }

  if (!response.ok) {
    throw new Error(
      data?.message ||
        data?.error ||
        text ||
        `${fallbackMessage} (status ${response.status}).`
    )
  }

  return data ?? { ok: true }
}

export const getTuitionsCount = async (query: string = "") => {
  try {
    const url = query
      ? `${BASE_URL}/tuitions/count?${query}`
      : `${BASE_URL}/tuitions/count`
    const response = await fetch(url, { cache: "no-store" })
    if (!response.ok) {
      throw new Error("Failed to fetch tuitions count.")
    }
    return await response.json()
  } catch (error) {
    console.error("Error fetching tuitions count:", error)
    throw error
  }
}

export const postTuition = async (tuitionData: FormValues) => {
  try {
    const response = await fetch(`${BASE_URL}/tuitions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(tuitionData),
    })

    return await parseActionResponse(response, "Failed to submit tuition")
  } catch (error) {
    console.error("Error posting tuition:", error)
    throw error
  }
}

/**
 * Generic tuition update — PATCH /tuitions/:id with a partial body.
 * Keep the payload limited to tutor-editable fields (or admin approval
 * fields when called from the admin flow).
 */
export const updateTuition = async (
  tuitionId: string,
  updates: Partial<FormValues> & Record<string, unknown>
) => {
  try {
    const response = await fetch(
      `${BASE_URL}/tuitions/${encodeURIComponent(tuitionId)}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      }
    )

    return await parseActionResponse(response, "Failed to update tuition")
  } catch (error) {
    console.error("Error updating tuition:", error)
    throw error
  }
}

export const updateApprovalStatus = async (
  tuitionId: string,
  status: "approved" | "rejected"
) => updateTuition(tuitionId, { approvalStatus: status })

export const deleteTuition = async (tuitionId: string) => {
  try {
    const response = await fetch(
      `${BASE_URL}/tuitions/${encodeURIComponent(tuitionId)}`,
      {
        method: "DELETE",
      }
    )

    return await parseActionResponse(response, "Failed to delete tuition")
  } catch (error) {
    console.error("Error deleting tuition:", error)
    throw error
  }
}
