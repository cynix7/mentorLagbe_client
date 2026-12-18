"use client"

import Link from "next/link"
import {
  BookOpen,
  ClipboardCheck,
  CreditCard,
  FileText,
  Home,
  LayoutDashboard,
  PlusCircle,
  User,
  Users,
  type LucideIcon,
} from "lucide-react"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
} from "@/components/ui/sidebar"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { authClient } from "@/lib/auth-client"

type Role = "admin" | "student" | "tutor"

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}

interface MenuItem {
  id: string
  name: string
  url: string
  icon: LucideIcon
}

const menuItemsbyrole: Record<Role, MenuItem[]> = {
  student: [
    {
      id: "student-overview",
      name: "Overview",
      url: "/dashboard/student",
      icon: LayoutDashboard,
    },
    {
      id: "student-applications",
      name: "My Applications",
      url: "/dashboard/student/my-applications",
      icon: FileText,
    },
    {
      id: "student-profile",
      name: "Profile",
      url: "/dashboard/profile",
      icon: User,
    },
  ],
  tutor: [
    {
      id: "tutor-overview",
      name: "Overview",
      url: "/dashboard/tutor",
      icon: LayoutDashboard,
    },
    {
      id: "tutor-post-tuition",
      name: "Post a Tuition",
      url: "/dashboard/tutor/post-tuition",
      icon: PlusCircle,
    },
    {
      id: "tutor-my-tuitions",
      name: "My Tuitions",
      url: "/dashboard/tutor/my-tuitions",
      icon: BookOpen,
    },
    {
      id: "tutor-applicants",
      name: "Manage Applicants",
      url: "/dashboard/tutor/applicants",
      icon: Users,
    },
    {
      id: "tutor-profile",
      name: "Profile",
      url: "/dashboard/profile",
      icon: User,
    },
  ],
  admin: [
    {
      id: "admin-overview",
      name: "Overview",
      url: "/dashboard/admin",
      icon: LayoutDashboard,
    },
    {
      id: "admin-users",
      name: "User Management",
      url: "/dashboard/admin/users",
      icon: Users,
    },
    {
      id: "admin-tuitions",
      name: "Tuition Approvals",
      url: "/dashboard/admin/tuitions",
      icon: ClipboardCheck,
    },
    {
      id: "admin-transactions",
      name: "Transactions",
      url: "/dashboard/admin/transactions",
      icon: CreditCard,
    },
    {
      id: "admin-profile",
      name: "Profile",
      url: "/dashboard/profile",
      icon: User,
    },
  ],
}

export function DashboardSidebar() {
  const { data: session, isPending } = authClient.useSession()
  const role: Role = session?.user?.role ?? "student"

  const user = session?.user
  const avatarSrc = user?.image || undefined
  const displayName = user?.name || (isPending ? "…" : "Guest")

  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center gap-3 px-2 py-1.5">
          <Avatar size="default" className="size-9">
            {avatarSrc && <AvatarImage src={avatarSrc} alt={displayName} />}
            <AvatarFallback className="bg-primary/10 text-xs font-bold text-primary">
              {initials(displayName) || "?"}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
            <p className="truncate text-sm font-semibold text-sidebar-foreground">
              {displayName}
            </p>
            <p className="truncate text-xs text-sidebar-foreground/70 capitalize">
              {user ? `${role} account` : "Not signed in"}
            </p>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            {menuItemsbyrole[role].map((item) => (
              <SidebarMenuItem key={item.id}>
                <SidebarMenuButton render={<Link href={item.url} />}>
                  <item.icon />
                  <span>{item.name}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarSeparator />
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton render={<Link href="/" />}>
              <Home />
              <span>Home</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
