import { supabase } from '../config/supabase'
import type {
  SubscriptionPlan,
  UserSubscription,
  PaymentRequest,
  PlanId,
} from '../types/database'

// ─── Plans ────────────────────────────────────────────────────────────────────

/** Fetch all active subscription plans (Basic / Advance / Premium). */
export const getSubscriptionPlans = async (): Promise<SubscriptionPlan[]> => {
  const { data, error } = await supabase
    .from('subscription_plans')
    .select('*')
    .eq('is_active', true)
    .order('price_vnd', { ascending: true })

  if (error) throw error
  return (data || []) as SubscriptionPlan[]
}

// ─── Current user's subscription ─────────────────────────────────────────────

/** Get the current user's active subscription row. */
export const getUserSubscription = async (): Promise<UserSubscription | null> => {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError) throw userError
  if (!user) return null

  const { data, error } = await supabase
    .from('user_subscriptions')
    .select('*')
    .eq('user_id', user.id)
    .maybeSingle()

  if (error) throw error
  return data as UserSubscription | null
}

/** Get how many tokens the current user has remaining. */
export const getUserTokensRemaining = async (): Promise<number> => {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError) throw userError
  if (!user) return 0

  const { data, error } = await supabase
    .from('profiles')
    .select('tokens_remaining')
    .eq('id', user.id)
    .single()

  if (error) throw error
  return (data as { tokens_remaining: number }).tokens_remaining ?? 0
}

// ─── QR / Payment Request ─────────────────────────────────────────────────────

/**
 * Generates a short, unique reference code the user includes
 * in their bank transfer note so you can identify the payment.
 * Format: DAI-XXXXXX  (6 uppercase alphanumeric chars)
 */
const generateReferenceCode = (): string => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = 'DAI-'
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)]
  }
  return code
}

export interface CreateQRPaymentInput {
  plan_id: PlanId
  amount_vnd: number
}

/**
 * Creates a pending QR payment request in the database.
 * Returns the created record (includes the reference_code to show the user).
 */
export const createQRPaymentRequest = async (
  input: CreateQRPaymentInput,
): Promise<PaymentRequest> => {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError) throw userError
  if (!user) throw new Error('User is not authenticated.')

  const referenceCode = generateReferenceCode()

  const { data, error } = await supabase
    .from('payment_requests')
    .insert({
      user_id: user.id,
      plan_id: input.plan_id,
      method: 'qr_transfer',
      amount_vnd: input.amount_vnd,
      status: 'pending',
      reference_code: referenceCode,
    })
    .select()
    .single()

  if (error) throw error
  return data as PaymentRequest
}

/**
 * After a user submits a QR payment, upsert their subscription
 * row to 'pending' so admins know to verify.
 */
export const setPendingSubscription = async (planId: PlanId): Promise<void> => {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError) throw userError
  if (!user) throw new Error('User is not authenticated.')

  const { error } = await supabase.from('user_subscriptions').upsert(
    {
      user_id: user.id,
      plan_id: planId,
      status: 'pending',
      payment_method: 'qr_transfer',
    },
    { onConflict: 'user_id' },
  )

  if (error) throw error
}
