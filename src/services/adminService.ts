import { supabase } from '../config/supabase'
import type { PaymentRequest, UserSubscription, Profile, SubscriptionPlan } from '../types/database'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface PendingPaymentRow {
  payment: PaymentRequest
  profile: Pick<Profile, 'id' | 'email' | 'display_name'>
  plan: Pick<SubscriptionPlan, 'id' | 'name' | 'price_vnd' | 'tokens_per_month'>
}

/** A payment request with its joined tables, as returned by Supabase. */
type PendingPaymentQueryRow = PaymentRequest & {
  profiles: PendingPaymentRow['profile']
  subscription_plans: PendingPaymentRow['plan']
}

export interface AdminUserRow {
  profile: Profile
  subscription: UserSubscription | null
}

// ─── Guard: verify caller is admin ───────────────────────────────────────────

export const requireAdmin = async (): Promise<void> => {
  // Use getSession() instead of getUser() — reads from local cache without a
  // network request, preventing "lock stolen" warnings when called in parallel.
  const { data: { session }, error: authError } = await supabase.auth.getSession()
  const user = session?.user
  if (authError || !user) throw new Error('Not authenticated.')

  const { data, error } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (error) throw new Error(`RLS blocked profile read: ${error.message}`)
  if (!data) throw new Error('Profile not found.')
  if (data.role !== 'admin') throw new Error(`Access denied. Your role is: "${data.role}"`)
}

// ─── Dashboard stats ─────────────────────────────────────────────────────────

export interface AdminStats {
  totalUsers: number
  pendingPayments: number
  activeSubscriptions: number
  totalRevenue: number
}

export const getAdminStats = async (): Promise<AdminStats> => {
  await requireAdmin()

  const [usersRes, pendingRes, activeRes, revenueRes] = await Promise.all([
    supabase.from('profiles').select('id', { count: 'exact', head: true }),
    supabase.from('payment_requests').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase.from('user_subscriptions').select('id', { count: 'exact', head: true }).eq('status', 'active').neq('plan_id', 'basic'),
    supabase.from('payment_requests').select('amount_vnd').eq('status', 'confirmed'),
  ])

  const totalRevenue = (revenueRes.data || []).reduce((sum, r) => sum + (r.amount_vnd ?? 0), 0)

  return {
    totalUsers: usersRes.count ?? 0,
    pendingPayments: pendingRes.count ?? 0,
    activeSubscriptions: activeRes.count ?? 0,
    totalRevenue,
  }
}

// ─── Pending payments ─────────────────────────────────────────────────────────

export const getPendingPayments = async (): Promise<PendingPaymentRow[]> => {
  await requireAdmin()

  const { data, error } = await supabase
    .from('payment_requests')
    .select(`
      *,
      profiles ( id, email, display_name ),
      subscription_plans ( id, name, price_vnd, tokens_per_month )
    `)
    .eq('status', 'pending')
    .order('created_at', { ascending: false })

  if (error) throw error

  return ((data || []) as PendingPaymentQueryRow[]).map(({ profiles, subscription_plans, ...payment }) => ({
    payment,
    profile: profiles,
    plan: subscription_plans,
  }))
}

// ─── Confirm payment ──────────────────────────────────────────────────────────

export const adminConfirmPayment = async (paymentRequestId: string): Promise<void> => {
  await requireAdmin()

  // 1. Fetch the request
  const { data: req, error: reqErr } = await supabase
    .from('payment_requests')
    .select('*')
    .eq('id', paymentRequestId)
    .eq('status', 'pending')
    .single()

  if (reqErr || !req) throw new Error('Payment request not found or already processed.')

  const tokens = req.plan_id === 'premium' ? 999 : req.plan_id === 'advance' ? 50 : 1

  // 2. Mark payment as confirmed
  const { error: e1 } = await supabase
    .from('payment_requests')
    .update({ status: 'confirmed', confirmed_at: new Date().toISOString() })
    .eq('id', paymentRequestId)
  if (e1) throw e1

  // 3. Activate subscription (30-day expiry)
  const expiresAt = new Date()
  expiresAt.setDate(expiresAt.getDate() + 30)

  const { error: e2 } = await supabase
    .from('user_subscriptions')
    .upsert({
      user_id: req.user_id,
      plan_id: req.plan_id,
      status: 'active',
      payment_method: 'qr_transfer',
      started_at: new Date().toISOString(),
      expires_at: expiresAt.toISOString(),
    }, { onConflict: 'user_id' })
  if (e2) throw e2

  // 4. Update profile tokens + plan
  const { error: e3 } = await supabase
    .from('profiles')
    .update({ tokens_remaining: tokens, plan_id: req.plan_id })
    .eq('id', req.user_id)
  if (e3) throw e3
}

// ─── Reject payment ───────────────────────────────────────────────────────────

export const adminRejectPayment = async (paymentRequestId: string): Promise<void> => {
  await requireAdmin()

  const { error } = await supabase
    .from('payment_requests')
    .update({ status: 'failed' })
    .eq('id', paymentRequestId)

  if (error) throw error

  // Revert subscription to basic
  const { data: req } = await supabase
    .from('payment_requests')
    .select('user_id')
    .eq('id', paymentRequestId)
    .single()

  if (req) {
    await supabase.from('user_subscriptions').upsert({
      user_id: req.user_id,
      plan_id: 'basic',
      status: 'active',
      payment_method: 'free',
    }, { onConflict: 'user_id' })
  }
}

// ─── All users ────────────────────────────────────────────────────────────────

export const getAllUsers = async (): Promise<AdminUserRow[]> => {
  await requireAdmin()

  const { data: profiles, error } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw error

  const { data: subs } = await supabase
    .from('user_subscriptions')
    .select('*')

  const subMap = new Map((subs || []).map((s: UserSubscription) => [s.user_id, s]))

  return (profiles || []).map((p: Profile) => ({
    profile: p,
    subscription: subMap.get(p.id) ?? null,
  }))
}

// ─── Products ─────────────────────────────────────────────────────────────────

export interface AdminProduct {
  id: string
  name_vi: string
  room_types: string[]
  themes: string[]
  price_vnd: number
  affiliate_link: string
  description: string | null
  is_active: boolean
  created_at: string | null
}

export interface CreateProductInput {
  name_vi: string
  room_types: string[]
  themes: string[]
  price_vnd: number
  affiliate_link: string
  description: string | null
  is_active: boolean
}

export const getAllProducts = async (): Promise<AdminProduct[]> => {
  await requireAdmin()

  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw error
  return (data || []) as AdminProduct[]
}

export const createProduct = async (input: CreateProductInput): Promise<AdminProduct> => {
  await requireAdmin()

  const { data, error } = await supabase
    .from('products')
    .insert(input)
    .select()
    .single()

  if (error) throw error
  return data as AdminProduct
}

export const updateProduct = async (
  productId: string,
  input: Partial<CreateProductInput>,
): Promise<AdminProduct> => {
  await requireAdmin()

  const { data, error } = await supabase
    .from('products')
    .update(input)
    .eq('id', productId)
    .select()
    .single()

  if (error) throw error
  return data as AdminProduct
}

export const deleteProduct = async (productId: string): Promise<void> => {
  await requireAdmin()

  const { error } = await supabase
    .from('products')
    .delete()
    .eq('id', productId)

  if (error) throw error
}
