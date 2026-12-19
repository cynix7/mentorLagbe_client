"use server"

import { authFetch, protectedMutation } from "../core/server"

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000"

export const getPremiumUserById = async (userId: string) => {
  const res = await authFetch(`${BASE_URL}/user/${userId}/premium`)

  if (!res.ok) {
    throw new Error(`Failed to fetch premium status for user ${userId}`)
  }

  return await res.json()
}

export const updateUserRole = async (
  userId: string,
  role: "student" | "tutor" | "admin"
) => {
  const res = await protectedMutation(
    `${BASE_URL}/user/${userId}/role`,
    "PATCH",
    { role }
  )

  if (!res.ok) {
    throw new Error("Failed to update the user's role.")
  }

  return res.json()
}

export const getUsers= async ()=>{

  const res= await authFetch(`${BASE_URL}/user`);
  return (await res).json();
}
