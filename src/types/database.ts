export type RoomType = 'living_room' | 'bedroom' | 'workspace'
export type ThemeType = 'japandi' | 'korean_cozy' | 'indochine' | 'modern_minimalist' | 'luxury'
export type ColorPalette = 'warm_wood' | 'beige_cream' | 'sage_green' | 'monochrome' | 'pastel'
export type GenerationQuality = 'standard' | 'high' | '4k'
export type RoleType = 'user' | 'admin'
export type PlanId = 'basic' | 'advance' | 'premium'
export type SubscriptionStatus = 'active' | 'pending' | 'cancelled'
export type PaymentMethod = 'stripe' | 'qr_transfer' | 'free'
export type PaymentStatus = 'pending' | 'confirmed' | 'failed'

export interface Profile {
  id: string
  email: string
  display_name: string | null
  role: RoleType
  plan_id: PlanId
  tokens_remaining: number
  created_at: string
}

export interface Product {
  id: string
  name_vi: string
  room_type: string
  theme: string
  color_palette: string | null
  price_vnd: number
  affiliate_link: string
  ai_description: string | null
  is_active: boolean
  created_at: string | null
}

export interface Design {
  id: string
  user_id: string
  project_name: string | null
  original_image_url: string
  generated_image_url: string
  room_type: RoomType
  theme: ThemeType
  color_palette: string | null
  created_at: string
}

export interface DesignProduct {
  design_id: string
  product_id: string
}

export interface SubscriptionPlan {
  id: PlanId
  name: string
  price_vnd: number
  tokens_per_month: number   // -1 = unlimited
  features: string[]
  stripe_payment_link: string | null
  is_active: boolean
  created_at: string
}

export interface UserSubscription {
  id: string
  user_id: string
  plan_id: PlanId
  status: SubscriptionStatus
  payment_method: PaymentMethod | null
  started_at: string
  expires_at: string | null
  created_at: string
}

export interface PaymentRequest {
  id: string
  user_id: string
  plan_id: PlanId
  method: Exclude<PaymentMethod, 'free'>
  amount_vnd: number
  status: PaymentStatus
  reference_code: string | null
  stripe_session_id: string | null
  confirmed_at: string | null
  created_at: string
}
