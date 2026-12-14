// Paddle checkout: opens the €9/mo subscription, passing the parent's
// Supabase profile id as `custom_data` so the webhook can match payment → profile.
import { initializePaddle, type Paddle } from '@paddle/paddle-js'

const TOKEN = import.meta.env.VITE_PADDLE_CLIENT_TOKEN
const PRICE_ID = import.meta.env.VITE_PADDLE_PRICE_ID
const ENV = (import.meta.env.VITE_PADDLE_ENV || 'sandbox') as 'sandbox' | 'production'

let paddlePromise: Promise<Paddle | undefined> | null = null

export function isBillingConfigured(): boolean {
  return Boolean(TOKEN && PRICE_ID)
}

export async function subscribe(profileId: string, email: string): Promise<void> {
  if (!TOKEN || !PRICE_ID) {
    throw new Error('Paddle not configured (VITE_PADDLE_CLIENT_TOKEN / VITE_PADDLE_PRICE_ID)')
  }
  paddlePromise ??= initializePaddle({ environment: ENV, token: TOKEN })
  const paddle = await paddlePromise
  if (!paddle) throw new Error('Paddle failed to load')
  paddle.Checkout.open({
    items: [{ priceId: PRICE_ID, quantity: 1 }],
    customer: { email },
    customData: { profile_id: profileId },
  })
}
