"use client"

import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cancelApplication } from "@/lib/actions/applications"

interface CancelApplicationButtonProps {
  applicationId: string
}

export function CancelApplicationButton({
  applicationId,
}: CancelApplicationButtonProps) {
  const router = useRouter()

  async function handleCancel() {
    if (!applicationId) return

    try {
      await cancelApplication(applicationId)
      toast.success("Application cancelled.")
      router.refresh()
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to cancel application."
      )
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="gap-1.5 text-destructive hover:bg-destructive/10 hover:text-destructive"
      onClick={handleCancel}
    >
      <Trash2 className="size-3.5" />
      Cancel
    </Button>
  )
}
