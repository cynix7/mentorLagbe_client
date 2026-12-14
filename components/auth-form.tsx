"use client"

import { useState, type FormEvent } from "react"
import Image from "next/image"
import Link from "next/link"
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  User,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

interface AuthFormProps {
  mode: "sign-in" | "sign-up"
  onSubmit?: (data: Record<string, FormDataEntryValue>) => void | Promise<void>
}

const SIGN_UP_ROLES = [
  {
    value: "student",
    label: "Student",
  },
  {
    value: "tutor",
    label: "Tutor / Mentor",
  },
] as const

export function AuthForm({ mode, onSubmit }: AuthFormProps) {
  const isSignUp = mode === "sign-up"
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [selectedRole, setSelectedRole] = useState<"student" | "tutor">(
    "student"
  )
  const [passwordError, setPasswordError] = useState<string | null>(null)
  const [confirmPasswordError, setConfirmPasswordError] = useState<
    string | null
  >(null)
  const [submittedPayload, setSubmittedPayload] = useState<Record<
    string,
    FormDataEntryValue
  > | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPasswordError(null)
    setConfirmPasswordError(null)

    const formData = new FormData(event.currentTarget)
    const data = Object.fromEntries(formData.entries())

    if (isSignUp) {
      const password = String(data.password ?? "")
      const confirmPassword = String(data.confirmPassword ?? "")

      if (password.length < 8) {
        setPasswordError("Password must be at least 8 characters long.")
        setSubmittedPayload(null)
        return
      }

      if (password !== confirmPassword) {
        setConfirmPasswordError("Passwords do not match.")
        setSubmittedPayload(null)
        return
      }
    }

    setSubmittedPayload(data)
    await onSubmit?.(data)
  }

  return (
    <section className="relative flex flex-1 items-center justify-center overflow-hidden px-4 py-12 sm:px-6 sm:py-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -top-24 left-1/4 size-80 rounded-full bg-primary/12 blur-3xl" />
        <div className="absolute right-1/4 -bottom-24 size-80 rounded-full bg-violet-500/12 blur-3xl" />
      </div>

      <div className="relative w-full max-w-md rounded-3xl border border-border/85 bg-card/95 p-6 shadow-xl shadow-primary/5 backdrop-blur sm:p-8">
        <div className="flex flex-col items-center text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <Image
              src="/images/mentorlagbe-logo.svg"
              alt="MentorLagbe logo"
              width={36}
              height={36}
              className="size-9 rounded-xl"
            />
            <span className="text-xl font-bold tracking-tight text-foreground">
              Mentor<span className="text-primary">Lagbe</span>
            </span>
          </Link>

          <h1 className="mt-5 text-2xl font-bold tracking-tight text-foreground">
            {isSignUp ? "Create Your Account" : "Welcome Back"}
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            {isSignUp
              ? "Join MentorLagbe as a student, guardian, or verified tutor."
              : "Sign in to manage your tuitions, applications, and profile."}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Authentication mode"
          className="mt-6 grid grid-cols-2 gap-1 rounded-2xl border border-border/80 bg-muted/60 p-1"
        >
          <Link
            href="/sign-in"
            role="tab"
            aria-selected={!isSignUp}
            className={cn(
              "rounded-xl py-2 text-center text-sm font-semibold transition-all outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
              !isSignUp
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Sign In
          </Link>
          <Link
            href="/sign-up"
            role="tab"
            aria-selected={isSignUp}
            className={cn(
              "rounded-xl py-2 text-center text-sm font-semibold transition-all outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
              isSignUp
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Sign Up
          </Link>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {isSignUp && (
            <>
              <div className="space-y-2">
                <Label>I am joining as</Label>
                <div className="grid grid-cols-2 gap-2.5">
                  {SIGN_UP_ROLES.map((roleOption) => {
                    const active = selectedRole === roleOption.value
                    return (
                      <label
                        key={roleOption.value}
                        className={cn(
                          "cursor-pointer rounded-xl border p-3 transition-all",
                          active
                            ? "border-primary bg-primary/10 text-foreground shadow-xs"
                            : "border-border/80 bg-background text-muted-foreground hover:border-primary/40"
                        )}
                      >
                        <input
                          type="radio"
                          name="role"
                          value={roleOption.value}
                          checked={active}
                          onChange={() => setSelectedRole(roleOption.value)}
                          className="sr-only"
                        />
                        <p className="text-xs font-bold text-foreground">
                          {roleOption.label}
                        </p>
                      </label>
                    )
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="name">Full Name</Label>
                <div className="relative">
                  <User className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="name"
                    name="name"
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="Enter your full name"
                    className="h-10 rounded-xl pl-9"
                  />
                </div>
              </div>
            </>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="email">Email Address</Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                className="h-10 rounded-xl pl-9"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                minLength={8}
                aria-invalid={Boolean(passwordError)}
                onChange={() => {
                  if (passwordError) setPasswordError(null)
                  if (confirmPasswordError) setConfirmPasswordError(null)
                }}
                autoComplete={isSignUp ? "new-password" : "current-password"}
                placeholder="Minimum 8 characters"
                className="h-10 rounded-xl pr-10 pl-9"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                {showPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>
            {passwordError && (
              <p className="flex items-center gap-1.5 text-xs font-medium text-destructive">
                <AlertCircle className="size-3.5 shrink-0" />
                {passwordError}
              </p>
            )}
          </div>

          {isSignUp && (
            <div className="space-y-1.5">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  minLength={8}
                  aria-invalid={Boolean(confirmPasswordError)}
                  onChange={() => {
                    if (confirmPasswordError) setConfirmPasswordError(null)
                  }}
                  autoComplete="new-password"
                  placeholder="Re-enter your password"
                  className="h-10 rounded-xl pr-10 pl-9"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
              {confirmPasswordError && (
                <p className="flex items-center gap-1.5 text-xs font-medium text-destructive">
                  <AlertCircle className="size-3.5 shrink-0" />
                  {confirmPasswordError}
                </p>
              )}
            </div>
          )}

          <Button
            type="submit"
            size="lg"
            className="mt-2 h-11 w-full gap-2 rounded-xl font-semibold shadow-md shadow-primary/20"
          >
            {isSignUp ? "Create Account" : "Sign In"}
            <ArrowRight className="size-4" />
          </Button>
        </form>

        {submittedPayload && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-primary/30 bg-primary/10 p-3 text-xs text-foreground">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
            <div className="min-w-0">
              <p className="font-semibold">
                Form data collected ({Object.keys(submittedPayload).length}{" "}
                fields)
              </p>
              <p className="mt-0.5 text-muted-foreground">
                Logged to browser console and ready for auth integration.
              </p>
            </div>
          </div>
        )}

        <p className="mt-6 text-center text-sm text-muted-foreground">
          {isSignUp ? "Already have an account?" : "Don't have an account?"}{" "}
          <Link
            href={isSignUp ? "/sign-in" : "/sign-up"}
            className="font-semibold text-primary underline-offset-4 hover:underline"
          >
            {isSignUp ? "Sign In" : "Sign Up"}
          </Link>
        </p>
      </div>
    </section>
  )
}
