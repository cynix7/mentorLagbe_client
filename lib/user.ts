export const USER_ROLES = ["student", "tutor", "admin"] as const

export type UserRole = (typeof USER_ROLES)[number]

export type SessionUser = {
  id: string
  name: string
  email: string
  role: UserRole
  avatar: string
}

export const ROLE_LABELS: Record<UserRole, string> = {
  student: "Student",
  tutor: "Tutor",
  admin: "Admin",
}

type AuthUserLike = {
  id: string
  name: string
  email: string
  image?: string | null
  role?: unknown
}

export function normalizeRole(value: unknown): UserRole {
  return value === "tutor" || value === "admin" || value === "student"
    ? value
    : "student"
}

export function toSessionUser(user: AuthUserLike): SessionUser {
  const role = normalizeRole(user.role)

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role,
    avatar: user.image || `/images/avatars/${role}.svg`,
  }
}

export function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase()
}
