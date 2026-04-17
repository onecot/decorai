export type RoomType = 'living_room' | 'bedroom' | 'workspace'
export type ThemeType = 'japandi' | 'korean_cozy' | 'indochine' | 'modern_minimalist'
export type RoleType = 'user' | 'admin'

export interface Profile {
  id: string
  email: string
  display_name: string | null
  role: RoleType
  created_at: string
}

export interface Product {
  id: string
  name_vi: string
  room_type: string
  theme: string
  price_vnd: number
  affiliate_link: string
  ai_description: string | null
  is_active: boolean
  created_at: string | null
}

export interface Design {
  id: string
  user_id: string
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
