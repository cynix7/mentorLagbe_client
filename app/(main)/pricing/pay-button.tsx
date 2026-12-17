import { CreditCard } from "lucide-react"

import { Button } from "@/components/ui/button"

export function PayButton({ label }: { label: string }) {
  // Submits the surrounding <form action="/api/checkout_sessions">,
  // which creates a Stripe Checkout session and redirects to it.
  return (
    <Button
      type="submit"
      size="lg"
      className="h-12 w-full gap-2 rounded-xl font-semibold"
    >
      <CreditCard className="size-4" />
      {label}
    </Button>
  )
}
