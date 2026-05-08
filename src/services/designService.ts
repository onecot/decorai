import { supabase } from '../config/supabase'
import type { Design, DesignProduct, RoomType, ThemeType } from '../types/database'

export interface CreateDesignInput {
  project_name?: string | null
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
      project_name: input.project_name || null,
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

  const designs = (data || []) as Design[]

  // Resolve private storage paths to signed URLs
  for (const design of designs) {
    design.original_image_url = await createSignedUrl(design.original_image_url)
    design.generated_image_url = await createSignedUrl(design.generated_image_url)
  }

  return designs
}

export const deleteDesign = async (designId: string): Promise<void> => {
  const { error } = await supabase
    .from('designs')
    .delete()
    .eq('id', designId)

  if (error) throw error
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

  // Store as "bucket:path" so we can generate signed URLs later
  return `${bucket}:${objectPath}`
}

/**
 * Creates a signed URL (1 hour expiry) from a stored "bucket:path" reference.
 * Falls back to the raw value if it doesn't match the expected format.
 */
const createSignedUrl = async (storedPath: string): Promise<string> => {
  // If it's already a full URL (legacy data), return as-is
  if (storedPath.startsWith('http')) return storedPath

  const separatorIndex = storedPath.indexOf(':')
  if (separatorIndex === -1) return storedPath

  const bucket = storedPath.substring(0, separatorIndex)
  const objectPath = storedPath.substring(separatorIndex + 1)

  const { data, error } = await supabase
    .storage
    .from(bucket)
    .createSignedUrl(objectPath, 3600) // 1 hour

  if (error || !data?.signedUrl) {
    console.error('Failed to create signed URL:', error)
    return storedPath
  }

  return data.signedUrl
}
