export type TuitionMode = "Home Tuition" | "Online" | "Group Batch"
export type TuitionApprovalStatus = "approved" | "pending" | "rejected"
export type TuitionLifecycleStatus = "active" | "closed"
export type TuitionSortOption =
  "newest" | "salary-desc" | "salary-asc" | "urgent"

export interface DemoTuition {
  id: string
  tuitionCode: string
  title: string
  subject: string
  classLevel: string
  mode: TuitionMode
  location: string
  schedule: string
  salary: number
  salaryLabel: string
  postedAgo: string
  postedRank: number
  applicantsCount: number
  isUrgent: boolean
  isVerified: boolean
  approvalStatus: TuitionApprovalStatus
  status: TuitionLifecycleStatus
  studentGender: "Male" | "Female" | "Any"
  preferredTutor: string
  description: string
}

export const DEMO_TUITIONS: DemoTuition[] = [
  {
    id: "tui-101",
    tuitionCode: "ML-2041",
    title: "HSC Physics & Higher Math Specialist",
    subject: "Physics & Math",
    classLevel: "HSC (Class 11–12)",
    mode: "Home Tuition",
    location: "Dhanmondi, Dhaka",
    schedule: "4 days/week · 1.5 hrs",
    salary: 10000,
    salaryLabel: "৳10,000/mo",
    postedAgo: "2 hours ago",
    postedRank: 1,
    applicantsCount: 7,
    isUrgent: true,
    isVerified: true,
    approvalStatus: "approved",
    status: "active",
    studentGender: "Male",
    preferredTutor: "BUET / DU Physics or Engineering undergrad",
    description:
      "Looking for an experienced mentor to cover HSC 1st & 2nd paper Physics and Higher Math with weekly chapter tests and board question solving.",
  },
  {
    id: "tui-102",
    tuitionCode: "ML-2042",
    title: "O-Level IGCSE Chemistry & Biology",
    subject: "Chemistry & Bio",
    classLevel: "O-Level (Cambridge)",
    mode: "Online",
    location: "Online · Live 1-on-1",
    schedule: "3 days/week · 1 hr",
    salary: 8500,
    salaryLabel: "৳8,500/mo",
    postedAgo: "4 hours ago",
    postedRank: 2,
    applicantsCount: 11,
    isUrgent: false,
    isVerified: true,
    approvalStatus: "approved",
    status: "active",
    studentGender: "Female",
    preferredTutor: "English Medium background preferred",
    description:
      "Cambridge IGCSE candidate needs structured past-paper practice, lab alternative-to-practical guidance, and concept review.",
  },
  {
    id: "tui-103",
    tuitionCode: "ML-2043",
    title: "IELTS Academic & Spoken English",
    subject: "English & IELTS",
    classLevel: "University / Adult",
    mode: "Online",
    location: "Online · Interactive",
    schedule: "3 days/week · 1 hr",
    salary: 9000,
    salaryLabel: "৳9,000/mo",
    postedAgo: "6 hours ago",
    postedRank: 3,
    applicantsCount: 15,
    isUrgent: true,
    isVerified: true,
    approvalStatus: "approved",
    status: "active",
    studentGender: "Any",
    preferredTutor: "IELTS Band 8.0+ mentor",
    description:
      "Focused 8-week preparation targeting Band 7.5+ with timed writing Task 1/2 feedback and live speaking mock interviews.",
  },
  {
    id: "tui-104",
    tuitionCode: "ML-2044",
    title: "Class 8 All Subjects (English Version)",
    subject: "All Subjects",
    classLevel: "Class 8 (EV)",
    mode: "Home Tuition",
    location: "Uttara Sector 7, Dhaka",
    schedule: "5 days/week · 1.5 hrs",
    salary: 7500,
    salaryLabel: "৳7,500/mo",
    postedAgo: "1 day ago",
    postedRank: 4,
    applicantsCount: 9,
    isUrgent: false,
    isVerified: true,
    approvalStatus: "approved",
    status: "active",
    studentGender: "Female",
    preferredTutor: "Female tutor preferred, experienced in EV",
    description:
      "Regular homework supervision and strong foundational coaching in Math, Science, and English for an English Version Class 8 student.",
  },
  {
    id: "tui-105",
    tuitionCode: "ML-2045",
    title: "Python & Full-Stack Web Mentorship",
    subject: "Coding & Tech",
    classLevel: "Beginner to Intermediate",
    mode: "Group Batch",
    location: "Banani, Dhaka / Hybrid",
    schedule: "3 days/week · 2 hrs",
    salary: 12000,
    salaryLabel: "৳12,000/mo",
    postedAgo: "1 day ago",
    postedRank: 5,
    applicantsCount: 6,
    isUrgent: false,
    isVerified: true,
    approvalStatus: "approved",
    status: "active",
    studentGender: "Any",
    preferredTutor: "Software engineer or CSE senior",
    description:
      "Small 4-learner cohort learning Python fundamentals, REST APIs, TypeScript, and Next.js project architecture with code reviews.",
  },
  {
    id: "tui-106",
    tuitionCode: "ML-2046",
    title: "Engineering Admission Math & Physics",
    subject: "Admission Prep",
    classLevel: "Admission Candidate",
    mode: "Group Batch",
    location: "Mirpur 10, Dhaka",
    schedule: "4 days/week · 2 hrs",
    salary: 14000,
    salaryLabel: "৳14,000/mo",
    postedAgo: "2 days ago",
    postedRank: 6,
    applicantsCount: 18,
    isUrgent: true,
    isVerified: true,
    approvalStatus: "approved",
    status: "active",
    studentGender: "Male",
    preferredTutor: "BUET / CKRUET mentor with 2+ yrs exp",
    description:
      "Intensive problem-solving sessions for engineering admission tests with daily timed quizzes and concept shortcut drills.",
  },
  {
    id: "tui-107",
    tuitionCode: "ML-2047",
    title: "SSC General Math & Higher Math",
    subject: "Physics & Math",
    classLevel: "SSC (Class 9–10)",
    mode: "Home Tuition",
    location: "Bashundhara R/A, Dhaka",
    schedule: "4 days/week · 1.5 hrs",
    salary: 8000,
    salaryLabel: "৳8,000/mo",
    postedAgo: "2 days ago",
    postedRank: 7,
    applicantsCount: 10,
    isUrgent: false,
    isVerified: true,
    approvalStatus: "approved",
    status: "active",
    studentGender: "Male",
    preferredTutor: "Public university STEM student",
    description:
      "Need patient guidance on trigonometry, geometry proofs, and creative board exam problem solving for SSC 2027 candidate.",
  },
  {
    id: "tui-108",
    tuitionCode: "ML-2048",
    title: "A-Level Accounting & Economics",
    subject: "Business & Accounting",
    classLevel: "A-Level (Edexcel)",
    mode: "Online",
    location: "Online · Live 1-on-1",
    schedule: "3 days/week · 1.5 hrs",
    salary: 11000,
    salaryLabel: "৳11,000/mo",
    postedAgo: "3 days ago",
    postedRank: 8,
    applicantsCount: 5,
    isUrgent: false,
    isVerified: true,
    approvalStatus: "approved",
    status: "active",
    studentGender: "Female",
    preferredTutor: "IBA / NSU BBA/Economics graduate",
    description:
      "Comprehensive AS & A2 Edexcel Accounting and Economics coaching with essay evaluation and mark-scheme alignment.",
  },
  {
    id: "tui-109",
    tuitionCode: "ML-2049",
    title: "Medical Admission Biology & Chemistry",
    subject: "Chemistry & Bio",
    classLevel: "Admission Candidate",
    mode: "Home Tuition",
    location: "Mohammadpur, Dhaka",
    schedule: "5 days/week · 1.5 hrs",
    salary: 13000,
    salaryLabel: "৳13,000/mo",
    postedAgo: "4 days ago",
    postedRank: 9,
    applicantsCount: 14,
    isUrgent: true,
    isVerified: true,
    approvalStatus: "approved",
    status: "active",
    studentGender: "Female",
    preferredTutor: "DMC / SSMC student (Female preferred)",
    description:
      "Line-by-line textbook mastery, MCQ speed practice, and weekly mock exams tailored for Medical college admission.",
  },
  {
    id: "tui-110",
    tuitionCode: "ML-2050",
    title: "Pending Admin Review Listing (Demo Excluded)",
    subject: "English & IELTS",
    classLevel: "Class 6",
    mode: "Home Tuition",
    location: "Gulshan 2, Dhaka",
    schedule: "3 days/week · 1 hr",
    salary: 7000,
    salaryLabel: "৳7,000/mo",
    postedAgo: "5 hours ago",
    postedRank: 10,
    applicantsCount: 0,
    isUrgent: false,
    isVerified: false,
    approvalStatus: "pending",
    status: "active",
    studentGender: "Any",
    preferredTutor: "Any qualified tutor",
    description: "Awaiting admin verification before public listing.",
  },
  {
    id: "tui-111",
    tuitionCode: "ML-2051",
    title: "Closed Tuition Listing (Demo Excluded)",
    subject: "All Subjects",
    classLevel: "Class 5",
    mode: "Online",
    location: "Online",
    schedule: "3 days/week · 1 hr",
    salary: 5000,
    salaryLabel: "৳5,000/mo",
    postedAgo: "2 weeks ago",
    postedRank: 11,
    applicantsCount: 12,
    isUrgent: false,
    isVerified: true,
    approvalStatus: "approved",
    status: "closed",
    studentGender: "Any",
    preferredTutor: "Any qualified tutor",
    description: "This position has already been filled.",
  },
]

export function getApprovedActiveTuitions(): DemoTuition[] {
  return DEMO_TUITIONS.filter(
    (item) => item.approvalStatus === "approved" && item.status === "active"
  )
}

export function getAvailableSubjects(): string[] {
  const subjects = new Set(
    getApprovedActiveTuitions().map((item) => item.subject)
  )
  return Array.from(subjects).sort((a, b) => a.localeCompare(b))
}

export function filterDemoTuitions({
  mode,
  subject,
  minSalary,
  query,
  sort = "newest",
  limit,
}: {
  mode?: string | null
  subject?: string | null
  minSalary?: number
  query?: string | null
  sort?: TuitionSortOption
  limit?: number
}) {
  const normalizedQuery = query?.trim().toLowerCase() ?? ""

  const filtered = getApprovedActiveTuitions().filter((item) => {
    const matchesMode =
      !mode || mode === "All" || item.mode.toLowerCase() === mode.toLowerCase()

    const matchesSubject =
      !subject ||
      subject === "All" ||
      item.subject.toLowerCase() === subject.toLowerCase()

    const matchesSalary =
      typeof minSalary !== "number" ||
      Number.isNaN(minSalary) ||
      item.salary >= minSalary

    const matchesQuery =
      !normalizedQuery ||
      item.title.toLowerCase().includes(normalizedQuery) ||
      item.subject.toLowerCase().includes(normalizedQuery) ||
      item.location.toLowerCase().includes(normalizedQuery) ||
      item.classLevel.toLowerCase().includes(normalizedQuery) ||
      item.preferredTutor.toLowerCase().includes(normalizedQuery) ||
      item.tuitionCode.toLowerCase().includes(normalizedQuery)

    return matchesMode && matchesSubject && matchesSalary && matchesQuery
  })

  const sorted = [...filtered].sort((a, b) => {
    switch (sort) {
      case "salary-desc":
        return b.salary - a.salary
      case "salary-asc":
        return a.salary - b.salary
      case "urgent":
        if (a.isUrgent !== b.isUrgent) {
          return a.isUrgent ? -1 : 1
        }
        return a.postedRank - b.postedRank
      case "newest":
      default:
        return a.postedRank - b.postedRank
    }
  })

  return typeof limit === "number" && limit > 0
    ? sorted.slice(0, limit)
    : sorted
}
