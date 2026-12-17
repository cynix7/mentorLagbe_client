import { redirect } from "next/navigation"

import { stripe } from "@/lib/stripe"
import { checkoutVerify } from "@/lib/actions/payment"

export default async function Success({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>
}) {
  const { session_id } = await searchParams

  if (!session_id)
    throw new Error("Please provide a valid session_id (`cs_test_...`)")

  const {
    status,
    payment_status,
    customer_email,
    metadata,
    payment_intent,
    customer_details,
  } = await stripe.checkout.sessions.retrieve(session_id, {
    expand: ["line_items", "payment_intent"],
  })

  if (status === "open") {
    return redirect("/")
  }

  if (status === "complete" && payment_status === "paid") {
    const result = await checkoutVerify(session_id)

    if (!result?.success) {
      return (
        <section
          id="success"
          className="mx-auto max-w-xl px-4 py-16 text-center"
        >
          <h1 className="text-2xl font-bold">Payment received</h1>
          <p className="mt-3 text-muted-foreground">
            We couldn&apos;t activate your Pro plan automatically (
            {result?.message ?? "verification failed"}). Don&apos;t worry—you
            won&apos;t be charged twice. Please contact support and we&apos;ll
            activate it for you.
          </p>
        </section>
      )
    }

    return (
      <section id="success">
        <p>
          We appreciate your business! A confirmation email will be sent to{" "}
          {customer_details?.email}. If you have any questions, please email{" "}
          <a href="mailto:orders@example.com">orders@example.com</a>.
        </p>
      </section>
    )
  }

  // Anything else (expired, complete-but-unpaid, ...) → back to pricing
  return redirect("/pricing")
}
