import { describe, expect, beforeEach, it, vi } from 'vitest'
import {
  clearPendingDraft,
  getPendingConfig,
  getPendingDraft,
  getPendingImage,
  getPendingProjectName,
  savePendingConfig,
  savePendingImage,
  savePendingProjectName,
} from '../../services/projectDraftService'

describe('projectDraftService', () => {
  const makeStorage = () => {
    const store = new Map<string, string>()

    return {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        store.set(key, value)
      },
      removeItem: (key: string) => {
        store.delete(key)
      },
      clear: () => {
        store.clear()
      },
    }
  }

  beforeEach(() => {
    vi.stubGlobal('localStorage', makeStorage())
    localStorage.clear()
  })

  it('saves and restores a complete pending draft including quality', () => {
    savePendingImage('data:image/png;base64,abc123')
    savePendingProjectName('My Living Room')
    savePendingConfig('living_room', 'japandi', 'warm_wood', 'high')

    const draft = getPendingDraft()

    expect(draft).not.toBeNull()
    expect(draft?.projectName).toBe('My Living Room')
    expect(draft?.roomType).toBe('living_room')
    expect(draft?.theme).toBe('japandi')
    expect(draft?.colorPalette).toBe('warm_wood')
    expect(draft?.quality).toBe('high')
  })

  it('returns null config when any required value is missing', () => {
    savePendingConfig('living_room', 'japandi', 'warm_wood', 'standard')
    localStorage.removeItem('decorai_pending_quality')

    expect(getPendingConfig()).toBeNull()
  })

  it('clears all pending draft keys', () => {
    savePendingImage('img')
    savePendingProjectName('Project')
    savePendingConfig('workspace', 'modern_minimalist', 'monochrome', '4k')

    clearPendingDraft()

    expect(getPendingImage()).toBeNull()
    expect(getPendingProjectName()).toBe('PROJECT NAME')
    expect(getPendingConfig()).toBeNull()
    expect(getPendingDraft()).toBeNull()
  })
})
