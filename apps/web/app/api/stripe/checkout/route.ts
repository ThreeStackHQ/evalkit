import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { eq } from "drizzle-orm"
import { db } from "@/lib/db"
import { getStripe, PLANS, type PlanKey } from "@/lib/stripe"
import { authOptions } from "@/lib/auth"
import { workspaces } from "@evalkit/db"
import { env } from "@/lib/env"

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await req.json() as { plan?: string }
  const planKey = (body.plan ?? "indie") as PlanKey

  if (!["indie", "pro"].includes(planKey)) {
    return NextResponse.json({ error: "Invalid plan" }, { status: 400 })
  }

  const plan = PLANS[planKey]
  if (!plan.priceId) {
    return NextResponse.json({ error: "Plan has no price ID" }, { status: 400 })
  }

  // @ts-expect-error — extended session type
  const userId = session.user.id as string
  // @ts-expect-error — extended session type
  const workspaceId = session.user.workspaceId as string | null

  if (!workspaceId) {
    return NextResponse.json({ error: "No workspace found" }, { status: 400 })
  }

  const [ws] = await db
    .select()
    .from(workspaces)
    .where(eq(workspaces.id, workspaceId))
    .limit(1)

  if (!ws) {
    return NextResponse.json({ error: "Workspace not found" }, { status: 404 })
  }

  const stripe = getStripe()

  // Create or get Stripe customer
  let customerId = ws.stripeCustomerId
  if (!customerId) {
    const customerParams = {
      metadata: { workspaceId, userId },
      ...(session.user.email ? { email: session.user.email } : {}),
    }
    const customer = await stripe.customers.create(customerParams)
    customerId = customer.id
    await db
      .update(workspaces)
      .set({ stripeCustomerId: customerId })
      .where(eq(workspaces.id, workspaceId))
  }

  const checkoutSession = await stripe.checkout.sessions.create({
    customer: customerId,
    mode: "subscription",
    payment_method_types: ["card"],
    line_items: [{ price: plan.priceId(), quantity: 1 }],
    success_url: `${env.NEXTAUTH_URL}/dashboard/settings?upgraded=true`,
    cancel_url: `${env.NEXTAUTH_URL}/dashboard/settings?canceled=true`,
    metadata: { workspaceId, plan: planKey },
  })

  return NextResponse.json({ url: checkoutSession.url })
}
