export type TuitionMode = "Online" | "Offline" | "Home Tuition" | "Group Batch"

export interface TuitionItem {
  id: string
  tuitionCode?: string
  title: string
  subject: string
  classLevel: string
  mode: TuitionMode
  monthlyFee?: number
  salary?: number
  salaryLabel?: string
  tutorName?: string
  location?: string
  schedule?: string
  postedAgo?: string
  applicantsCount?: number
  isUrgent?: boolean
  approvalStatus?: "approved" | "pending" | "rejected"
  isActive?: boolean
  status?: "active" | "closed"
  studentGender?: "Male" | "Female" | "Any"
  preferredTutor?: string
  description?: string
}
