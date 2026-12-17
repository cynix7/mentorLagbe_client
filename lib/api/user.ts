const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000"

export const getPremiumUserById = async (userId: string) => {
  const res = await fetch(`${BASE_URL}/user/${userId}/premium`, {
    cache: "no-store",
  })

  if (!res.ok) {
    throw new Error(`Failed to fetch premium status for user ${userId}`)
  }

  return await res.json()
}
