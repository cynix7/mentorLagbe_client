"use client"

import { toast } from "sonner"

import { AuthForm } from "@/components/auth-form"
import { authClient } from "@/lib/auth-client"
import { useRouter } from "next/navigation"
export default function SignUpPage() {
  const router = useRouter()
  async function handleSignUp(data: Record<string, FormDataEntryValue>) {
    const { data: resultData, error } = await authClient.signUp.email({
      name: data.name as string,
      email: data.email as string,
      password: data.password as string,
      callbackURL: "/",
      role: String(data.role) as "student" | "tutor",
    })
    if (error) {
      console.error("Sign Up error:", error)
      toast.error(
        error.message || "Could not create your account. Please try again."
      )
      return
    }
    console.log("Sign Up response:", resultData)
    toast.success("Account created successfully!")
    router.refresh()
    router.push("/")
  }

  return <AuthForm mode="sign-up" onSubmit={handleSignUp} />
}
