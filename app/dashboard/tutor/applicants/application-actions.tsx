"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Check, Loader2, X } from "lucide-react"

import { Button } from "@/components/ui/button"

type NewStatus = "Accepted" | "Rejected"

interface ApplicationActionsProps {
  applicationId: string
}

export function ApplicationActions({ applicationId }: ApplicationActionsProps) {
  const router = useRouter()
  const [updating, setUpdating] = useState<NewStatus | null>(null)

  async function handleStatus(status: NewStatus) {
    if (!applicationId || updating) return
    setUpdating(status)
    try {
      // TODO: Uncomment once the status-update API is ready.
      // const BASE_URL =
      //   process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000"
      // const res = await fetch(`${BASE_URL}/applications/${applicationId}`, {
      //   method: "PATCH",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify({ status }),
      // })
      // if (!res.ok) throw new Error("Failed to update application status.")
      toast.success(`Application ${status.toLowerCase()}.`)
      router.refresh()
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to update application status."
      )
    } finally {
      setUpdating(null)
    }
  }

  return (
    <div className="flex items-center gap-2">
      <Button
        type="button"
        size="sm"
        className="gap-1.5 bg-emerald-600 text-white hover:bg-emerald-700"
        disabled={updating !== null}
        onClick={() => handleStatus("Accepted")}
      >
        {updating === "Accepted" ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <Check className="size-3.5" />
        )}
        Accept
      </Button>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="gap-1.5 text-destructive hover:bg-destructive/10 hover:text-destructive"
        disabled={updating !== null}
        onClick={() => handleStatus("Rejected")}
      >
        {updating === "Rejected" ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <X className="size-3.5" />
        )}
        Reject
      </Button>
    </div>
  )
}
