import Stripe from "stripe"
import { env } from "./env"

let _stripe: Stripe | undefined

export function getStripe(): Stripe {
  return (_stripe ??= new Stripe(env.STRIPE_SECRET_KEY, {
    apiVersion: "2026-02-25.clover",
    typescript: true,
  }))
}

export const PLANS = {
  free: { name: "Free", price: 0, suites: 3, priceId: null },
  indie: { name: "Indie", price: 9, suites: 20, priceId: () => env.STRIPE_PRICE_INDIE },
  pro: { name: "Pro", price: 29, suites: Infinity, priceId: () => env.STRIPE_PRICE_PRO },
} as const

export type PlanKey = keyof typeof PLANS
