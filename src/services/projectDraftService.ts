import type { RoomType, ThemeType } from '../types/database'

const PENDING_IMAGE_KEY = 'decorai_pending_image_data_url'
const PENDING_PROJECT_NAME_KEY = 'decorai_pending_project_name'
const PENDING_ROOM_TYPE_KEY = 'decorai_pending_room_type'
const PENDING_THEME_KEY = 'decorai_pending_theme'

export interface PendingProjectDraft {
  imageDataUrl: string
  projectName: string
  roomType: RoomType
  theme: ThemeType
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

export const savePendingConfig = (roomType: RoomType, theme: ThemeType) => {
  localStorage.setItem(PENDING_ROOM_TYPE_KEY, roomType)
  localStorage.setItem(PENDING_THEME_KEY, theme)
}

export const getPendingConfig = (): { roomType: RoomType; theme: ThemeType } | null => {
  const roomType = localStorage.getItem(PENDING_ROOM_TYPE_KEY) as RoomType | null
  const theme = localStorage.getItem(PENDING_THEME_KEY) as ThemeType | null

  if (!roomType || !theme) return null
  return { roomType, theme }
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
  }
}

export const clearPendingDraft = () => {
  localStorage.removeItem(PENDING_IMAGE_KEY)
  localStorage.removeItem(PENDING_PROJECT_NAME_KEY)
  localStorage.removeItem(PENDING_ROOM_TYPE_KEY)
  localStorage.removeItem(PENDING_THEME_KEY)
}
