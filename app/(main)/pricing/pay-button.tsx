"use client"

import { toast } from "sonner"
import { CreditCard } from "lucide-react"

import { Button } from "@/components/ui/button"

export function PayButton() {
  function handlePay() {
    // TODO: Implement Stripe Checkout later.
    // 1) POST to your backend to create a Stripe Checkout session for the Pro Plan
    // 2) redirect to it: window.location.href = session.url
    toast.info("Stripe checkout will be integrated soon.")
  }

  return (
    <Button
      type="button"
      size="lg"
      className="h-12 w-full gap-2 rounded-xl font-semibold"
      onClick={handlePay}
    >
      <CreditCard className="size-4" />
      Pay ৳490 with Stripe
    </Button>
  )
}
