"use server"

import { authFetch } from "../core/server"

export type ApplicationStatus = "Pending" | "Accepted" | "Rejected"

export interface TuitionApplication {
  tuitionId: string
  title: string
  tutorName: string
  tutorEmail: string
  monthlyFee: number

  studentId: string
  studentName: string
  studentEmail: string

  phone: string
  preferredSchedule: string
  learningNote: string

  appliedDate: string
  status: ApplicationStatus
}

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000"

export const getApplications = async (query: string = "") => {
  try {
    const url = query
      ? `${BASE_URL}/applications?${query}`
      : `${BASE_URL}/applications`
    const response = await authFetch(url);
    return await response.json()
  } catch (error) {
    console.error("Error fetching applications:", error)
    throw error
  }
}
export const getApplicationsCount = async (query: string = "") => {
  try {
    const url = query
      ? `${BASE_URL}/applications/count?${query}`
      : `${BASE_URL}/applications/count`
    const response = await fetch(url, { cache: "no-store" })
    return await response.json()
  } catch (error) {
    console.error("Error fetching applications count :", error)
    throw error
  }
}

export async function applyForTuition(data: TuitionApplication) {
  try {
    const response = await fetch(`${BASE_URL}/applications`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    })
    if (!response.ok) {
      let message = "Failed to submit the application."
      try {
        const data = (await response.json()) as {
          error?: string
          message?: string
        }
        message = data?.error || data?.message || message
      } catch {
        // Non-JSON error body — keep the fallback message
      }
      throw new Error(message)
    }
    const result = await response.json()
    return result
  } catch (error) {
    console.error("Error applying for tuition:", error)
    throw error
  }
}

export async function cancelApplication(applicationId: string) {
  try {
    const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000"
    const res = await fetch(`${BASE_URL}/applications/${applicationId}`, {
      method: "DELETE",
    })
    if (!res.ok) throw new Error("Failed to cancel the application.")
  } catch (error) {
    console.error("Error cancelling application:", error)
    throw error
  }
}

export async function updateApplicationStatus(
  applicationId: string,
  status: ApplicationStatus
) {
  try {
    const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000"
    const res = await fetch(`${BASE_URL}/applications/${applicationId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    })
    if (!res.ok) throw new Error("Failed to update application status.")
  } catch (error) {
    console.error("Error updating application status:", error)
    throw error
  }
}
