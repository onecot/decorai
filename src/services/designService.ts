import { supabase } from '../config/supabase'
import type { Design, DesignProduct, Product, RoomType, ThemeType } from '../types/database'

const DESIGNS_CACHE_TTL_MS = 5 * 60 * 1000

interface DesignsCacheEntry {
  designs: Design[]
  expiresAt: number
}

interface GetMyDesignsOptions {
  forceRefresh?: boolean
}

const designsCache = new Map<string, DesignsCacheEntry>()
const designsRequests = new Map<string, Promise<Design[]>>()
const designsCacheVersions = new Map<string, number>()

const cloneDesigns = (designs: Design[]): Design[] => designs.map((design) => ({ ...design }))

const getFreshCachedDesigns = (userId: string): Design[] | null => {
  const cached = designsCache.get(userId)
  if (!cached) return null

  if (cached.expiresAt <= Date.now()) {
    designsCache.delete(userId)
    return null
  }

  return cloneDesigns(cached.designs)
}

const setDesignsCache = (userId: string, designs: Design[]) => {
  designsCache.set(userId, {
    designs: cloneDesigns(designs),
    expiresAt: Date.now() + DESIGNS_CACHE_TTL_MS,
  })
}

const getDesignsCacheVersion = (userId: string): number => {
  return designsCacheVersions.get(userId) ?? 0
}

const invalidateDesignsCache = (userId: string) => {
  designsCache.delete(userId)
  designsRequests.delete(userId)
  designsCacheVersions.set(userId, getDesignsCacheVersion(userId) + 1)
}

export const getCachedMyDesigns = (userId: string): Design[] | null => {
  return getFreshCachedDesigns(userId)
}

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

  const uniqueProductIds = Array.from(new Set(input.product_ids?.filter(Boolean) ?? []))

  if (uniqueProductIds.length > 0) {
    const mappings: DesignProduct[] = uniqueProductIds.map((productId) => ({
      design_id: design.id,
      product_id: productId,
    }))

    const { error: mapError } = await supabase.from('design_products').insert(mappings)
    if (mapError) {
      invalidateDesignsCache(user.id)
      throw mapError
    }
  }

  invalidateDesignsCache(user.id)

  return design as Design
}

export const getDesignProducts = async (designId: string): Promise<Product[]> => {
  const { data, error } = await supabase
    .from('design_products')
    .select('products(*)')
    .eq('design_id', designId)

  if (error) throw error

  return (data || []).flatMap((row) => {
    const product = (row as { products: Product | Product[] | null }).products
    if (!product) return []
    return Array.isArray(product) ? product : [product]
  })
}

export const updateDesignProjectName = async (
  designId: string,
  projectName: string | null,
): Promise<Design> => {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError) throw userError
  if (!user) throw new Error('User is not authenticated.')

  const { data, error } = await supabase
    .from('designs')
    .update({ project_name: projectName })
    .eq('id', designId)
    .eq('user_id', user.id)
    .select()
    .single()

  if (error) throw error

  invalidateDesignsCache(user.id)

  return data as Design
}

export const getMyDesigns = async (options: GetMyDesignsOptions = {}): Promise<Design[]> => {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError) throw userError
  if (!user) return []

  if (!options.forceRefresh) {
    const cachedDesigns = getFreshCachedDesigns(user.id)
    if (cachedDesigns) return cachedDesigns

    const pendingRequest = designsRequests.get(user.id)
    if (pendingRequest) return cloneDesigns(await pendingRequest)
  }

  const requestCacheVersion = getDesignsCacheVersion(user.id)
  const request = (async () => {
    const { data, error } = await supabase
      .from('designs')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) throw error

    const designs = (data || []) as Design[]

    // Resolve private storage paths to signed URLs in parallel.
    const designsWithUrls = await Promise.all(
      designs.map(async (design) => ({
        ...design,
        original_image_url: await createSignedUrl(design.original_image_url),
        generated_image_url: await createSignedUrl(design.generated_image_url),
      }))
    )

    if (getDesignsCacheVersion(user.id) === requestCacheVersion) {
      setDesignsCache(user.id, designsWithUrls)
    }

    return designsWithUrls
  })()

  designsRequests.set(user.id, request)

  try {
    return cloneDesigns(await request)
  } finally {
    designsRequests.delete(user.id)
  }
}

export const deleteDesign = async (designId: string): Promise<void> => {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError) throw userError

  const { error } = await supabase
    .from('designs')
    .delete()
    .eq('id', designId)

  if (error) throw error

  if (user) {
    invalidateDesignsCache(user.id)
  }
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
