import { supabase } from '../config/supabase'
import type { Product, RoomType, ThemeType } from '../types/database'

const FALLBACK_PRODUCT_POOL_LIMIT = 20

const shuffleProducts = (products: Product[]): Product[] => {
  const shuffled = [...products]

  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    const current = shuffled[i]
    shuffled[i] = shuffled[j]
    shuffled[j] = current
  }

  return shuffled
}

const getDeterministicProductsByContext = async (
  roomType: RoomType,
  theme: ThemeType,
  limit: number,
): Promise<Product[]> => {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('is_active', true)
    .contains('room_types', [roomType])
    .contains('themes', [theme])
    .order('created_at', { ascending: false })
    .limit(FALLBACK_PRODUCT_POOL_LIMIT)

  if (error) throw error
  return shuffleProducts((data || []) as Product[]).slice(0, limit)
}

const isMissingRpcError = (error: { code?: string; message?: string }): boolean => {
  return error.code === 'PGRST202' || error.message?.includes('get_random_products_by_context') === true
}

export const getActiveProductsByContext = async (
  roomType: RoomType,
  theme: ThemeType,
  limit = 4,
): Promise<Product[]> => {
  const { data, error } = await supabase.rpc('get_random_products_by_context', {
    p_room_type: roomType,
    p_theme: theme,
    p_limit: limit,
  })

  if (error) {
    if (isMissingRpcError(error)) {
      return getDeterministicProductsByContext(roomType, theme, limit)
    }
    throw error
  }

  return (data || []) as Product[]
}
