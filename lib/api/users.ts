// Server-only: reads the request session via next/headers
import { headers } from "next/headers"

import { auth } from "@/lib/auth"

export type UserRole = "student" | "tutor" | "admin"

export interface ManagedUser {
  id: string
  name: string
  email: string
  role: UserRole
  premium: boolean
  emailVerified: boolean
  createdAt: string
}

const ROLES: UserRole[] = ["student", "tutor", "admin"]

interface RawUser {
  id?: string
  _id?: string
  name?: string
  email?: string
  role?: unknown
  premium?: unknown
  emailVerified?: unknown
  createdAt?: string | Date
}

// Legacy docs may carry a role outside our three (e.g. "user")
function normalizeRole(role: unknown): UserRole {
  return ROLES.includes(role as UserRole) ? (role as UserRole) : "student"
}

function normalizeCreatedAt(value: unknown): string {
  if (!value) return ""
  const date = new Date(value as string | Date)
  return Number.isNaN(date.getTime()) ? "" : date.toISOString()
}

function normalizeUser(raw: RawUser): ManagedUser {
  return {
    id: raw.id ?? (typeof raw._id === "string" ? raw._id : ""),
    name: raw.name ?? "Unnamed user",
    email: raw.email ?? "",
    role: normalizeRole(raw.role),
    premium: raw.premium === true,
    emailVerified: raw.emailVerified === true,
    createdAt: normalizeCreatedAt(raw.createdAt),
  }
}

export const getUsers = async (): Promise<ManagedUser[]> => {
  const response = await auth.api.listUsers({
    query: {
      sortBy: "name",
      sortDirection: "desc",
    },
    // This endpoint requires session cookies.
    headers: await headers(),
  })

  const rawUsers = Array.isArray(response)
    ? (response as RawUser[])
    : ((response as { users?: RawUser[] })?.users ?? [])

  return rawUsers.map(normalizeUser)
}
