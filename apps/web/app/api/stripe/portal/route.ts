import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { eq } from "drizzle-orm"
import { db } from "@/lib/db"
import { getStripe } from "@/lib/stripe"
import { authOptions } from "@/lib/auth"
import { workspaces } from "@evalkit/db"
import { env } from "@/lib/env"

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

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

  if (!ws?.stripeCustomerId) {
    return NextResponse.json({ error: "No Stripe customer found" }, { status: 400 })
  }

  const stripe = getStripe()

  const portalSession = await stripe.billingPortal.sessions.create({
    customer: ws.stripeCustomerId,
    return_url: `${env.NEXTAUTH_URL}/dashboard/settings`,
  })

  return NextResponse.json({ url: portalSession.url })
}
