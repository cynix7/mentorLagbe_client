"use client"

import { Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"

interface CancelApplicationButtonProps {
  applicationId: string
}

export function CancelApplicationButton({
  applicationId,
}: CancelApplicationButtonProps) {
  async function handleCancel() {
    if (!applicationId) return

    // TODO: Implement cancel once the DELETE API is ready.
    // const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000"
    // const res = await fetch(`${BASE_URL}/applications/${applicationId}`, {
    //   method: "DELETE",
    // })
    // if (!res.ok) throw new Error("Failed to cancel the application.")
    // router.refresh()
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
