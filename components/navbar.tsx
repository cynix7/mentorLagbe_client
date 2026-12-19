"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  BookOpen,
  ChevronDown,
  CreditCard,
  Home,
  Info,
  LayoutDashboard,
  LogOut,
  Menu,
  UserCog,
  type LucideIcon,
} from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

const PUBLIC_NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/", icon: Home },
  {
    label: "Browse Tuitions",
    shortLabel: "Browse",
    href: "/tuitions",
    icon: BookOpen,
  },
  { label: "Pro Plans", href: "/pricing", icon: CreditCard },
  { label: "About", href: "/about", icon: Info },
]

interface NavItem {
  label: string
  /** Shown instead of `label` below the lg breakpoint to save space */
  shortLabel?: string
  href: string
  icon: LucideIcon
}

const ROLE_BADGES = {
  student: "Student",
  tutor: "Tutor",
  admin: "Admin",
} as const

function roleBadge(role?: string) {
  return ROLE_BADGES[role as keyof typeof ROLE_BADGES] ?? "Student"
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}

function isActiveRoute(pathname: string, href: string) {
  if (href === "/") {
    return pathname === "/"
  }
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [isSigningOut, setIsSigningOut] = useState(false)

  const sessionUser = session?.user
  const avatarSrc = session?.user?.image || undefined
  const dashboardHref = `/dashboard/${sessionUser?.role ?? "student"}`
  const navItems: NavItem[] = sessionUser
    ? [
        ...PUBLIC_NAV_ITEMS,
        { label: "Dashboard", href: dashboardHref, icon: LayoutDashboard },
      ]
    : PUBLIC_NAV_ITEMS

  async function handleSignOut() {
    if (isSigningOut) return
    setIsSigningOut(true)
    try {
      await authClient.signOut()
      setMobileOpen(false)
      router.push("/")
      router.refresh()
    } finally {
      setIsSigningOut(false)
    }
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/80 bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <Image
            src="/images/mentorlagbe-logo.svg"
            alt="MentorLagbe logo"
            width={36}
            height={36}
            className="size-9 shrink-0 rounded-xl"
            priority
          />
          <span className="text-xl font-bold tracking-tight text-foreground">
            Mentor
            <span className="text-primary">Lagbe</span>
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 md:flex"
        >
          {navItems.map((item) => {
            const active = isActiveRoute(pathname, item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  active
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                )}
              >
                {item.shortLabel ? (
                  <>
                    <span className="lg:hidden">{item.shortLabel}</span>
                    <span className="hidden lg:inline">{item.label}</span>
                  </>
                ) : (
                  item.label
                )}
              </Link>
            )
          })}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          {isPending ? (
            <div
              aria-hidden="true"
              className="h-9 w-40 animate-pulse rounded-lg bg-muted"
            />
          ) : sessionUser ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="ghost"
                    className="h-10 gap-2.5 rounded-full border border-border/70 px-2.5 pr-3 hover:bg-muted/70"
                  />
                }
              >
                <Avatar size="sm">
                  <AvatarImage src={avatarSrc} alt={sessionUser.name} />
                  <AvatarFallback>
                    {initials(sessionUser.name) || "?"}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden items-center gap-2.5 lg:flex">
                  <span className="max-w-32 truncate text-sm font-medium text-foreground">
                    {sessionUser.name}
                  </span>
                  <Badge variant="secondary" className="shrink-0">
                    {roleBadge(sessionUser.role)}
                  </Badge>
                </span>

                <ChevronDown className="size-4 text-muted-foreground" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60 p-1.5">
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="flex flex-col gap-1 px-2 py-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-semibold text-foreground">
                        {sessionUser.name}
                      </span>
                      <Badge variant="secondary" className="shrink-0">
                        {roleBadge(sessionUser.role)}
                      </Badge>
                    </div>
                    <span className="truncate text-xs font-normal text-muted-foreground">
                      {sessionUser.email}
                    </span>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem render={<Link href={dashboardHref} />}>
                  <LayoutDashboard />
                  Dashboard
                </DropdownMenuItem>
                <DropdownMenuItem render={<Link href="/dashboard/profile" />}>
                  <UserCog />
                  Update Profile
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  disabled={isSigningOut}
                  onClick={handleSignOut}
                >
                  <LogOut />
                  {isSigningOut ? "Signing Out..." : "Sign Out"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Button
                variant="ghost"
                size="default"
                nativeButton={false}
                render={<Link href="/sign-in" />}
              >
                Sign In
              </Button>
              <Button
                size="default"
                nativeButton={false}
                render={<Link href="/sign-up" />}
              >
                Sign Up
              </Button>
            </>
          )}
        </div>

        <div className="flex items-center md:hidden">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Open navigation menu"
                />
              }
            >
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent side="right" className="w-[85vw] max-w-sm p-0">
              <SheetHeader className="border-b border-border/80 px-5 py-4 text-left">
                <SheetTitle className="flex items-center gap-2.5">
                  <Image
                    src="/images/mentorlagbe-logo.svg"
                    alt="MentorLagbe logo"
                    width={32}
                    height={32}
                    className="size-8 shrink-0 rounded-lg"
                  />
                  <span className="text-lg font-bold tracking-tight">
                    Mentor
                    <span className="text-primary">Lagbe</span>
                  </span>
                </SheetTitle>
                <SheetDescription className="sr-only">
                  Site navigation and account menu
                </SheetDescription>
              </SheetHeader>

              <div className="flex flex-1 flex-col justify-between overflow-y-auto p-4">
                <nav
                  aria-label="Mobile navigation"
                  className="flex flex-col gap-1"
                >
                  {navItems.map((item) => {
                    const Icon = item.icon
                    const active = isActiveRoute(pathname, item.href)
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                          active
                            ? "bg-primary/10 text-primary"
                            : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                        )}
                      >
                        <Icon className="size-4 shrink-0" />
                        <span>{item.label}</span>
                      </Link>
                    )
                  })}
                </nav>

                <div className="mt-6 border-t border-border/80 pt-4">
                  {isPending ? (
                    <div
                      aria-hidden="true"
                      className="h-20 w-full animate-pulse rounded-lg bg-muted"
                    />
                  ) : sessionUser ? (
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center gap-3 rounded-xl border border-border/80 bg-muted/40 p-3">
                        <Avatar size="lg">
                          <AvatarImage src={avatarSrc} alt={sessionUser.name} />
                          <AvatarFallback>
                            {initials(sessionUser.name) || "?"}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <p className="truncate text-sm font-semibold text-foreground">
                              {sessionUser.name}
                            </p>
                            <Badge variant="secondary" className="shrink-0">
                              {roleBadge(sessionUser.role)}
                            </Badge>
                          </div>
                          <p className="truncate text-xs text-muted-foreground">
                            {sessionUser.email}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-col gap-1">
                        <Link
                          href={dashboardHref}
                          onClick={() => setMobileOpen(false)}
                          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted/70"
                        >
                          <LayoutDashboard className="size-4 text-muted-foreground" />
                          Dashboard
                        </Link>
                        <Link
                          href="/dashboard/profile"
                          onClick={() => setMobileOpen(false)}
                          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted/70"
                        >
                          <UserCog className="size-4 text-muted-foreground" />
                          Update Profile
                        </Link>
                      </div>

                      <Button
                        variant="destructive"
                        className="w-full justify-center gap-2"
                        disabled={isSigningOut}
                        onClick={handleSignOut}
                      >
                        <LogOut className="size-4" />
                        {isSigningOut ? "Signing Out..." : "Sign Out"}
                      </Button>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2">
                      <Button
                        variant="outline"
                        className="w-full"
                        nativeButton={false}
                        onClick={() => setMobileOpen(false)}
                        render={<Link href="/sign-in" />}
                      >
                        Sign In
                      </Button>
                      <Button
                        className="w-full"
                        nativeButton={false}
                        onClick={() => setMobileOpen(false)}
                        render={<Link href="/sign-up" />}
                      >
                        Sign Up
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
