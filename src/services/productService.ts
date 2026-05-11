import { supabase } from '../config/supabase'
import type { Product, RoomType, ThemeType } from '../types/database'

export const getActiveProductsByContext = async (
  roomType: RoomType,
  theme: ThemeType,
  limit = 4,
): Promise<Product[]> => {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('is_active', true)
    .contains('room_types', [roomType])
    .contains('themes', [theme])
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) throw error
  return (data || []) as Product[]
}
