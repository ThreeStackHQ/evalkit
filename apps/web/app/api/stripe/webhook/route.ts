import { NextRequest, NextResponse } from "next/server"

/**
 * POST /api/stripe/webhook
 *
 * Handle Stripe webhook events for subscription lifecycle management.
 *
 * TODO: Implement full webhook handling:
 * 1. Verify Stripe signature using STRIPE_WEBHOOK_SECRET
 * 2. Handle events:
 *    - checkout.session.completed → create/update subscription
 *    - customer.subscription.updated → update plan/status
 *    - customer.subscription.deleted → downgrade to free
 *    - invoice.payment_failed → send alert email
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  const signature = request.headers.get("stripe-signature")

  if (!signature) {
    return NextResponse.json({ error: "Missing Stripe signature" }, { status: 400 })
  }

  let rawBody: string
  try {
    rawBody = await request.text()
  } catch {
    return NextResponse.json({ error: "Failed to read request body" }, { status: 400 })
  }

  // TODO: Verify signature with Stripe SDK
  // const stripe = new Stripe(env.STRIPE_SECRET_KEY)
  // const event = stripe.webhooks.constructEvent(rawBody, signature, env.STRIPE_WEBHOOK_SECRET)

  void rawBody // suppress unused variable warning in stub

  return NextResponse.json({ received: true }, { status: 200 })
}
