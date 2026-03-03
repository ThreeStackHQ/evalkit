import { NextRequest, NextResponse } from "next/server"
import { eq } from "drizzle-orm"
import Stripe from "stripe"
import { getStripe } from "@/lib/stripe"
import { db } from "@/lib/db"
import { workspaces, subscriptions } from "@evalkit/db"
import { env } from "@/lib/env"

export const runtime = "nodejs"

function getPeriodEnd(sub: Stripe.Subscription): Date {
  // Stripe API versions differ on field naming; handle both
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const raw = sub as any
  const epochSec: number =
    raw["current_period_end"] ??
    raw["currentPeriodEnd"] ??
    Math.floor(Date.now() / 1000) + 30 * 86400 // fallback: 30 days
  return new Date(epochSec * 1000)
}

export async function POST(req: NextRequest) {
  const bodyBuf = await req.arrayBuffer()
  const body = Buffer.from(bodyBuf).toString("utf-8")
  const sig = req.headers.get("stripe-signature")

  if (!sig) {
    return NextResponse.json({ error: "Missing stripe-signature" }, { status: 400 })
  }

  const stripe = getStripe()
  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(body, sig, env.STRIPE_WEBHOOK_SECRET)
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error"
    return NextResponse.json({ error: `Webhook error: ${message}` }, { status: 400 })
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const checkoutSession = event.data.object as Stripe.Checkout.Session
      const workspaceId = checkoutSession.metadata?.["workspaceId"]
      const plan = checkoutSession.metadata?.["plan"] as "indie" | "pro" | undefined
      const subscriptionId =
        typeof checkoutSession.subscription === "string"
          ? checkoutSession.subscription
          : checkoutSession.subscription?.id ?? null

      if (!workspaceId || !plan || !subscriptionId) break

      await db
        .update(workspaces)
        .set({ plan })
        .where(eq(workspaces.id, workspaceId))

      const sub = await stripe.subscriptions.retrieve(subscriptionId)
      const periodEnd = getPeriodEnd(sub)

      await db
        .insert(subscriptions)
        .values({
          workspaceId,
          stripeSubscriptionId: subscriptionId,
          status: sub.status,
          currentPeriodEnd: periodEnd,
        })
        .onConflictDoUpdate({
          target: subscriptions.workspaceId,
          set: {
            stripeSubscriptionId: subscriptionId,
            status: sub.status,
            currentPeriodEnd: periodEnd,
          },
        })

      break
    }

    case "customer.subscription.updated": {
      const sub = event.data.object as Stripe.Subscription
      const workspaceId = sub.metadata?.["workspaceId"]
      if (!workspaceId) break

      await db
        .update(subscriptions)
        .set({
          status: sub.status,
          currentPeriodEnd: getPeriodEnd(sub),
        })
        .where(eq(subscriptions.workspaceId, workspaceId))

      break
    }

    case "customer.subscription.deleted": {
      const sub = event.data.object as Stripe.Subscription
      const customerId =
        typeof sub.customer === "string" ? sub.customer : sub.customer.id

      const [ws] = await db
        .select({ id: workspaces.id })
        .from(workspaces)
        .where(eq(workspaces.stripeCustomerId, customerId))
        .limit(1)

      if (ws) {
        await db
          .update(workspaces)
          .set({ plan: "free" })
          .where(eq(workspaces.id, ws.id))

        await db
          .update(subscriptions)
          .set({ status: "canceled" })
          .where(eq(subscriptions.workspaceId, ws.id))
      }

      break
    }

    default:
      break
  }

  return NextResponse.json({ received: true })
}
