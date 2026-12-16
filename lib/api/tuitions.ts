const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000"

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

export const getTuitionById = async (tuitionId: string) => {
  const res = await fetch(
    `${BASE_URL}/tuitions/${tuitionId}`,
    { cache: "no-store" }
  )

  if (res.status === 404) {
    return null
  }

  if (!res.ok) {
    throw new Error(`Failed to fetch tuition with ID ${tuitionId}`)
  }

  const text = await res.text()
  return text ? JSON.parse(text) : null
}
