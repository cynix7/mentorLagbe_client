"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Check, Loader2, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { updateApprovalStatus } from "@/lib/actions/tuitions"

type NewStatus = "approved" | "rejected"

interface ApprovalActionsProps {
  tuitionId: string
  currentStatus?: string
}

export function ApprovalActions({
  tuitionId,
  currentStatus,
}: ApprovalActionsProps) {
  const router = useRouter()
  const [updating, setUpdating] = useState<NewStatus | null>(null)

  async function handleDecision(status: NewStatus) {
    if (!tuitionId || updating) return
    setUpdating(status)
    try {
      // Throws on failure — toast only shows if the update went through.
      await updateApprovalStatus(tuitionId, status)

      if (status === "approved") {
        toast.success("Tuition approved.")
      } else {
        toast.error("Tuition rejected.")
      }
      router.refresh()
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to update tuition status."
      )
    } finally {
      setUpdating(null)
    }
  }

  const isApproved = currentStatus?.toLowerCase() === "approved"
  const isRejected = currentStatus?.toLowerCase() === "rejected"

  return (
    <div className="flex items-center gap-2">
      <Button
        type="button"
        size="sm"
        className="gap-1.5 bg-emerald-600 text-white hover:bg-emerald-700"
        disabled={updating !== null || isApproved}
        onClick={() => handleDecision("approved")}
      >
        {updating === "approved" ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <Check className="size-3.5" />
        )}
        Approve
      </Button>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="gap-1.5 text-destructive hover:bg-destructive/10 hover:text-destructive"
        disabled={updating !== null || isRejected}
        onClick={() => handleDecision("rejected")}
      >
        {updating === "rejected" ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <X className="size-3.5" />
        )}
        Reject
      </Button>
    </div>
  )
}
