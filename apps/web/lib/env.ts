import { z } from "zod"

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  NEXTAUTH_SECRET: z.string().min(32),
  NEXTAUTH_URL: z.string().url(),
  OPENAI_API_KEY: z.string().min(1),
  STRIPE_SECRET_KEY: z.string().min(1),
  STRIPE_WEBHOOK_SECRET: z.string().min(1),
  STRIPE_PRICE_INDIE: z.string().min(1),
  STRIPE_PRICE_PRO: z.string().min(1),
  RESEND_API_KEY: z.string().min(1),
  RESEND_FROM_EMAIL: z.string().email().optional().default("noreply@evalkit.dev"),
  CRON_SECRET: z.string().min(32),
})

export type Env = z.infer<typeof envSchema>
export const env = envSchema.parse(process.env)
