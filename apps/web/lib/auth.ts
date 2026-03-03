import type { NextAuthOptions } from "next-auth"
import EmailProvider from "next-auth/providers/email"
import { DrizzleAdapter } from "@auth/drizzle-adapter"
import { Resend } from "resend"
import { randomBytes, createHash } from "crypto"
import { eq } from "drizzle-orm"
import { db } from "./db"
import { workspaces, workspaceApiKeys } from "@evalkit/db"
import { env } from "./env"

const resend = new Resend(env.RESEND_API_KEY)

export const authOptions: NextAuthOptions = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  adapter: DrizzleAdapter(db) as any,
  providers: [
    EmailProvider({
      from: env.RESEND_FROM_EMAIL,
      sendVerificationRequest: async ({ identifier: email, url }) => {
        await resend.emails.send({
          from: env.RESEND_FROM_EMAIL ?? "noreply@evalkit.dev",
          to: email,
          subject: "Sign in to EvalKit",
          html: `
            <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px;">
              <h1 style="font-size: 24px; font-weight: bold; margin-bottom: 8px;">EvalKit</h1>
              <p style="color: #666; margin-bottom: 32px;">CI/CD for AI features</p>
              <p>Click the button below to sign in to your account:</p>
              <a href="${url}" style="display: inline-block; background: #000; color: #fff; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: 600; margin: 16px 0;">
                Sign in to EvalKit
              </a>
              <p style="color: #999; font-size: 14px; margin-top: 24px;">
                If you did not request this email, you can safely ignore it.
                This link expires in 24 hours.
              </p>
            </div>
          `,
        })
      },
    }),
  ],
  session: {
    strategy: "database",
  },
  pages: {
    signIn: "/login",
    verifyRequest: "/verify",
  },
  callbacks: {
    async session({ session, user }) {
      if (session.user) {
        // @ts-expect-error — extending session type
        session.user.id = user.id

        // Attach workspaceId to session
        const ws = await db
          .select({ id: workspaces.id, slug: workspaces.slug, plan: workspaces.plan })
          .from(workspaces)
          .where(eq(workspaces.ownerId, user.id))
          .limit(1)
        // @ts-expect-error — extending session type
        session.user.workspaceId = ws[0]?.id ?? null
        // @ts-expect-error — extending session type
        session.user.workspacePlan = ws[0]?.plan ?? "free"
      }
      return session
    },

    async signIn({ user }) {
      if (!user.email || !user.id) return true

      // Check if workspace already exists for this user
      const existing = await db
        .select({ id: workspaces.id })
        .from(workspaces)
        .where(eq(workspaces.ownerId, user.id))
        .limit(1)

      if (existing.length === 0) {
        // First login — create workspace
        const emailPrefix = user.email.split("@")[0] ?? "user"
        const suffix = randomBytes(2).toString("hex")
        const slug = `${emailPrefix.toLowerCase().replace(/[^a-z0-9]/g, "-")}-${suffix}`

        const [ws] = await db
          .insert(workspaces)
          .values({
            name: emailPrefix,
            slug,
            ownerId: user.id,
          })
          .returning({ id: workspaces.id })

        if (ws) {
          // Generate API key — plaintext shown once, hashed for storage
          const plainKey = randomBytes(32).toString("hex")
          const keyHash = createHash("sha256").update(plainKey).digest("hex")

          await db.insert(workspaceApiKeys).values({
            workspaceId: ws.id,
            name: "Default",
            keyHash,
          })

          // NOTE: plainKey is available here for display but we can't send it via session.
          // The dashboard should prompt the user to generate a new key if needed.
        }
      }

      return true
    },
  },
}
