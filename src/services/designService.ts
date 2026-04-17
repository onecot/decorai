import { supabase } from '../config/supabase'
import type { Design, DesignProduct, RoomType, ThemeType } from '../types/database'

export interface CreateDesignInput {
  original_image_url: string
  generated_image_url: string
  room_type: RoomType
  theme: ThemeType
  color_palette?: string | null
  product_ids?: string[]
}

export const createDesign = async (input: CreateDesignInput): Promise<Design> => {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError) throw userError
  if (!user) throw new Error('User is not authenticated.')

  const { data: design, error: designError } = await supabase
    .from('designs')
    .insert({
      user_id: user.id,
      original_image_url: input.original_image_url,
      generated_image_url: input.generated_image_url,
      room_type: input.room_type,
      theme: input.theme,
      color_palette: input.color_palette || null,
    })
    .select()
    .single()

  if (designError) throw designError

  if (input.product_ids && input.product_ids.length > 0) {
    const mappings: DesignProduct[] = input.product_ids.map((productId) => ({
      design_id: design.id,
      product_id: productId,
    }))

    const { error: mapError } = await supabase.from('design_products').insert(mappings)
    if (mapError) throw mapError
  }

  return design as Design
}

export const getMyDesigns = async (): Promise<Design[]> => {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError) throw userError
  if (!user) return []

  const { data, error } = await supabase
    .from('designs')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (error) throw error
  return (data || []) as Design[]
}

const dataUrlToBlob = async (dataUrl: string): Promise<Blob> => {
  const response = await fetch(dataUrl)
  return response.blob()
}

const getFileExtensionFromType = (mimeType: string): string => {
  if (!mimeType.includes('/')) return 'jpg'
  return mimeType.split('/')[1] || 'jpg'
}

export const uploadDesignImageToBucket = async (
  bucket: 'original-images' | 'generated-images',
  imageDataUrl: string,
): Promise<string> => {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError) throw userError
  if (!user) throw new Error('User is not authenticated.')

  const blob = await dataUrlToBlob(imageDataUrl)
  const extension = getFileExtensionFromType(blob.type)
  const objectPath = `${user.id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extension}`

  const { error: uploadError } = await supabase
    .storage
    .from(bucket)
    .upload(objectPath, blob, {
      contentType: blob.type || 'image/jpeg',
      upsert: false,
    })

  if (uploadError) throw uploadError

  return `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/${bucket}/${objectPath}`
}
