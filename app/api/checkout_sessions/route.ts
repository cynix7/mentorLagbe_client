import { NextResponse } from "next/server"
import { headers } from "next/headers"
import { stripe } from "@/lib/stripe"
import { getSession } from "@/lib/core/server"

export async function POST() {
  const headersList = await headers()
  const origin = headersList.get("origin") ?? "http://localhost:3000"

  const userSession = await getSession()

  // No one to credit the Pro plan to — send them to sign in first
  if (!userSession) {
    return NextResponse.redirect(`${origin}/sign-in?redirectTo=/pricing`, 303)
  }

  let price: string

  if (userSession.user.role === "student") {
    price = "price_1UnZDWPj0JUMqM2pEUtOe7kN"
  } else if (userSession.user.role === "tutor") {
    price = "price_1UnZBcPj0JUMqM2p67nq37Qg"
  }else {
  return NextResponse.json({ error: "Invalid user role" }, { status: 400 })
}

  try {
    // Create Checkout Sessions from body params.
    const session = await stripe.checkout.sessions.create({
      line_items: [
        {
          // Provide the exact Price ID (for example, price_1234) of the product you want to sell
          price ,
          quantity: 1,
        },
      ],
      mode: "payment",
      customer_email: userSession.user.email,
      // The backend reads metadata.userId to mark this user as premium
      metadata: { userId: userSession.user.id },
      success_url: `${origin}/pricing/success?session_id={CHECKOUT_SESSION_ID}`,
      // Provide a name (for example, hosted_web_0001) to label this Checkout integration and measure its conversion independently
      integration_identifier: "MentorLagbeCheckout_001",
    })
    return NextResponse.redirect(session.url as string, 303)
  } catch (err) {
    const error = err instanceof Error ? err : new Error(String(err))
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
