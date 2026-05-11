import type { RoomType, ThemeType, ColorPalette, GenerationQuality } from '../types/database'

const PENDING_IMAGE_KEY = 'decorai_pending_image_data_url'
const PENDING_PROJECT_NAME_KEY = 'decorai_pending_project_name'
const PENDING_ROOM_TYPE_KEY = 'decorai_pending_room_type'
const PENDING_THEME_KEY = 'decorai_pending_theme'
const PENDING_COLOR_PALETTE_KEY = 'decorai_pending_color_palette'
const PENDING_QUALITY_KEY = 'decorai_pending_quality'

export interface PendingProjectDraft {
  imageDataUrl: string
  projectName: string
  roomType: RoomType
  theme: ThemeType
  colorPalette: ColorPalette
  quality: GenerationQuality
}

export const savePendingImage = (imageDataUrl: string) => {
  localStorage.setItem(PENDING_IMAGE_KEY, imageDataUrl)
}

export const getPendingImage = (): string | null => {
  return localStorage.getItem(PENDING_IMAGE_KEY)
}

export const savePendingProjectName = (projectName: string) => {
  localStorage.setItem(PENDING_PROJECT_NAME_KEY, projectName)
}

export const getPendingProjectName = (): string => {
  return localStorage.getItem(PENDING_PROJECT_NAME_KEY) || 'PROJECT NAME'
}

export const savePendingConfig = (
  roomType: RoomType,
  theme: ThemeType,
  colorPalette: ColorPalette,
  quality: GenerationQuality,
) => {
  localStorage.setItem(PENDING_ROOM_TYPE_KEY, roomType)
  localStorage.setItem(PENDING_THEME_KEY, theme)
  localStorage.setItem(PENDING_COLOR_PALETTE_KEY, colorPalette)
  localStorage.setItem(PENDING_QUALITY_KEY, quality)
}

export const getPendingConfig = (): { roomType: RoomType; theme: ThemeType; colorPalette: ColorPalette; quality: GenerationQuality } | null => {
  const roomType = localStorage.getItem(PENDING_ROOM_TYPE_KEY) as RoomType | null
  const theme = localStorage.getItem(PENDING_THEME_KEY) as ThemeType | null
  const colorPalette = localStorage.getItem(PENDING_COLOR_PALETTE_KEY) as ColorPalette | null
  const quality = localStorage.getItem(PENDING_QUALITY_KEY) as GenerationQuality | null

  if (!roomType || !theme || !colorPalette || !quality) return null
  return { roomType, theme, colorPalette, quality }
}

export const getPendingDraft = (): PendingProjectDraft | null => {
  const imageDataUrl = getPendingImage()
  const config = getPendingConfig()
  if (!imageDataUrl || !config) return null

  return {
    imageDataUrl,
    projectName: getPendingProjectName(),
    roomType: config.roomType,
    theme: config.theme,
    colorPalette: config.colorPalette,
    quality: config.quality,
  }
}

export const clearPendingDraft = () => {
  localStorage.removeItem(PENDING_IMAGE_KEY)
  localStorage.removeItem(PENDING_PROJECT_NAME_KEY)
  localStorage.removeItem(PENDING_ROOM_TYPE_KEY)
  localStorage.removeItem(PENDING_THEME_KEY)
  localStorage.removeItem(PENDING_COLOR_PALETTE_KEY)
  localStorage.removeItem(PENDING_QUALITY_KEY)
}
