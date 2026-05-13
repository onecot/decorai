import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import './Profile.css'
import { supabase } from '../config/supabase'
import type { User } from '@supabase/supabase-js'
import { getMyDesigns, getCachedMyDesigns, deleteDesign, getDesignProducts, updateDesignProjectName } from '../services/designService'
import { getUserTokensRemaining } from '../services/paymentService'
import type { Design, Product } from '../types/database'
import { useLanguage } from '../contexts/LanguageContext'
import { translations } from '../i18n/translations'

// Helper: append Supabase Image Transform params for optimized card loading
const getOptimizedImageUrl = (url: string): string => {
  if (!url) return url
  const separator = url.includes('?') ? '&' : '?'
  return `${url}${separator}width=280&quality=80`
}

export default function Profile() {
  const navigate = useNavigate()
  const { lang } = useLanguage()
  const t = translations[lang].profile
  const tn = translations[lang].nav
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const defaultAvatar = '/images/DefaultAvatar.jpg'
  const [avatarUrl, setAvatarUrl] = useState(defaultAvatar)
  const [uploading, setUploading] = useState(false)
  const [designs, setDesigns] = useState<Design[]>([])
  const [loadingDesigns, setLoadingDesigns] = useState(true)
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null)
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const location = useLocation()
  const [showSuccessModal, setShowSuccessModal] = useState(false)
  const [showShareModal, setShowShareModal] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<'time_created' | 'time_oldest'>('time_created')
  const [themeFilter, setThemeFilter] = useState<string>('all')
  const [roomFilter, setRoomFilter] = useState<string>('all')
  const [openFilter, setOpenFilter] = useState<'room' | 'theme' | null>(null)
  const [previewDesign, setPreviewDesign] = useState<Design | null>(null)
  const [lightboxProductsOpen, setLightboxProductsOpen] = useState(false)
  const [lightboxProducts, setLightboxProducts] = useState<Product[]>([])
  const [lightboxProductsLoading, setLightboxProductsLoading] = useState(false)
  const [lightboxProductsError, setLightboxProductsError] = useState<string | null>(null)
  const [lightboxProjectName, setLightboxProjectName] = useState('')
  const [lightboxNameSaving, setLightboxNameSaving] = useState(false)
  const [tokensRemaining, setTokensRemaining] = useState<number | null>(null)
  const loadedDesignsForUserRef = useRef<string | null>(null)
  const loadingDesignsForUserRef = useRef<string | null>(null)
  const lightboxProductsCacheRef = useRef<Record<string, Product[]>>({})
  const activeLightboxProductsRequestRef = useRef<string | null>(null)

  // Show success modal if redirected after saving a design
  useEffect(() => {
    if (location.state?.designSaved) {
      setShowSuccessModal(true)
      // Clear the state so it doesn't re-trigger on refresh
      window.history.replaceState({}, '')
    }
  }, [location.state])

  const loadDesignHistory = useCallback(async (options: { userId?: string; forceRefresh?: boolean } = {}) => {
    const { userId, forceRefresh = false } = options
    const cachedDesigns = userId && !forceRefresh ? getCachedMyDesigns(userId) : null

    if (cachedDesigns) {
      loadedDesignsForUserRef.current = userId ?? null
      setDesigns(cachedDesigns)
      setLoadingDesigns(false)
      return
    }

    if (userId && loadingDesignsForUserRef.current === userId) return

    try {
      if (userId) loadingDesignsForUserRef.current = userId
      setLoadingDesigns(true)
      const myDesigns = await getMyDesigns({ forceRefresh })
      loadedDesignsForUserRef.current = userId ?? null
      setDesigns(myDesigns)
    } catch (error) {
      console.error('Failed to load design history:', error)
      setDesigns([])
    } finally {
      if (!userId || loadingDesignsForUserRef.current === userId) {
        loadingDesignsForUserRef.current = null
      }
      setLoadingDesigns(false)
    }
  }, [])

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !user) return

    setUploading(true)
    const reader = new FileReader()
    reader.onloadend = () => {
      const base64 = reader.result as string
      // Save to localStorage keyed by user ID
      localStorage.setItem(`avatar_${user.id}`, base64)
      setAvatarUrl(base64)
      setUploading(false)
    }
    reader.onerror = () => {
      alert('Failed to read image file.')
      setUploading(false)
    }
    reader.readAsDataURL(file)
  }

  useEffect(() => {
    let mounted = true

    supabase.auth.getUser().then(async ({ data }) => {
      if (!mounted) return
      const currentUser = data.user
      if (!currentUser) {
        navigate('/login')
      } else {
        setUser(currentUser)
        const savedAvatar = localStorage.getItem(`avatar_${currentUser.id}`)
        if (savedAvatar) {
          setAvatarUrl(savedAvatar)
        }
        getUserTokensRemaining()
          .then((tokens) => {
            if (mounted) setTokensRemaining(tokens)
          })
          .catch((error) => {
            console.error('Failed to load token balance:', error)
            if (mounted) setTokensRemaining(0)
          })
        await loadDesignHistory({ userId: currentUser.id })
      }
      setLoading(false)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const currentUser = session?.user ?? null
      if (!currentUser) {
        navigate('/login')
      } else {
        setUser(currentUser)
        getUserTokensRemaining()
          .then(setTokensRemaining)
          .catch((error) => {
            console.error('Failed to load token balance:', error)
            setTokensRemaining(0)
          })
        if (loadedDesignsForUserRef.current !== currentUser.id) {
          loadDesignHistory({ userId: currentUser.id })
        }
      }
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [navigate, loadDesignHistory])

  // Apply saved theme on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme')
    if (savedTheme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark')
    }
  }, [])

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = () => setActiveMenuId(null)
    if (activeMenuId) {
      document.addEventListener('click', handleClickOutside)
      return () => document.removeEventListener('click', handleClickOutside)
    }
  }, [activeMenuId])

  // Close custom filters when clicking outside
  useEffect(() => {
    const handleClickOutside = () => setOpenFilter(null)
    if (openFilter) {
      document.addEventListener('click', handleClickOutside)
      return () => document.removeEventListener('click', handleClickOutside)
    }
  }, [openFilter])

  const toggleMenu = (e: React.MouseEvent, designId: string) => {
    e.stopPropagation()
    setActiveMenuId(prev => prev === designId ? null : designId)
  }

  const handleShare = async (e: React.MouseEvent, design: Design) => {
    e.stopPropagation()
    setActiveMenuId(null)
    try {
      await navigator.clipboard.writeText(design.generated_image_url)
      setShowShareModal(true)
    } catch {
      alert('Failed to copy link.')
    }
  }

  const handleDownload = async (e: React.MouseEvent, design: Design) => {
    e.stopPropagation()
    setActiveMenuId(null)
    try {
      const response = await fetch(design.generated_image_url)
      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `design-${design.id}.jpg`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch {
      alert('Failed to download image.')
    }
  }

  const handleDelete = (e: React.MouseEvent, designId: string) => {
    e.stopPropagation()
    setActiveMenuId(null)
    setDeleteConfirmId(designId)
  }

  const confirmDelete = async () => {
    if (!deleteConfirmId || deleting) return
    try {
      setDeleting(true)
      await deleteDesign(deleteConfirmId)
      setDesigns(prev => prev.filter(d => d.id !== deleteConfirmId))
    } catch {
      alert('Failed to delete design.')
    } finally {
      setDeleting(false)
      setDeleteConfirmId(null)
    }
  }

  const closeLightbox = useCallback(() => {
    setPreviewDesign(null)
    setLightboxProductsOpen(false)
    setLightboxProducts([])
    setLightboxProductsError(null)
    setLightboxProductsLoading(false)
    activeLightboxProductsRequestRef.current = null
  }, [])

  const openLightbox = (design: Design) => {
    setPreviewDesign(design)
    setLightboxProjectName(design.project_name || '')
    setLightboxNameSaving(false)
    setLightboxProductsOpen(false)
    setLightboxProducts(lightboxProductsCacheRef.current[design.id] ?? [])
    setLightboxProductsError(null)
    setLightboxProductsLoading(false)
  }

  const saveLightboxProjectName = async () => {
    if (!previewDesign || lightboxNameSaving) return

    const trimmedName = lightboxProjectName.trim()
    const nextName = trimmedName || null
    const currentName = previewDesign.project_name || null

    if (nextName === currentName) {
      setLightboxProjectName(trimmedName)
      return
    }

    try {
      setLightboxNameSaving(true)
      const updatedDesign = await updateDesignProjectName(previewDesign.id, nextName)
      setPreviewDesign(prev => prev && prev.id === updatedDesign.id ? { ...prev, project_name: updatedDesign.project_name } : prev)
      setDesigns(prev => prev.map(design => design.id === updatedDesign.id ? { ...design, project_name: updatedDesign.project_name } : design))
      setLightboxProjectName(updatedDesign.project_name || '')
    } catch (error) {
      console.error('Failed to update project name:', error)
      setLightboxProjectName(previewDesign.project_name || '')
      alert('Failed to update project name.')
    } finally {
      setLightboxNameSaving(false)
    }
  }

  const handleToggleLightboxProducts = async () => {
    if (!previewDesign) return

    const shouldOpen = !lightboxProductsOpen
    setLightboxProductsOpen(shouldOpen)
    if (!shouldOpen) return

    const cachedProducts = lightboxProductsCacheRef.current[previewDesign.id]
    if (cachedProducts) {
      setLightboxProducts(cachedProducts)
      setLightboxProductsError(null)
      return
    }

    const requestDesignId = previewDesign.id
    activeLightboxProductsRequestRef.current = requestDesignId
    setLightboxProductsLoading(true)
    setLightboxProductsError(null)

    try {
      const products = await getDesignProducts(requestDesignId)
      lightboxProductsCacheRef.current[requestDesignId] = products
      if (activeLightboxProductsRequestRef.current === requestDesignId) {
        setLightboxProducts(products)
      }
    } catch (error) {
      console.error('Failed to load saved design products:', error)
      if (activeLightboxProductsRequestRef.current === requestDesignId) {
        setLightboxProducts([])
        setLightboxProductsError(t.lightboxProductsError)
      }
    } finally {
      if (activeLightboxProductsRequestRef.current === requestDesignId) {
        activeLightboxProductsRequestRef.current = null
        setLightboxProductsLoading(false)
      }
    }
  }

  // Close lightbox on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox()
    }
    if (previewDesign) document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [previewDesign, closeLightbox])

  if (loading) return null

  const displayName = user?.user_metadata?.display_name || user?.email?.split('@')[0] || 'User'
  const displayEmail = user?.email || 'No email'
  const tokenDisplay = tokensRemaining === null
    ? '--'
    : tokensRemaining === 999
      ? t.unlimitedTokens
      : tokensRemaining.toString()

  const formatTheme = (theme: string) => {
    return theme
      .split('_')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ')
  }

  const formatRoom = (room: string) => {
    return room
      .split('_')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ')
  }

  const formatDate = (iso: string) => {
    const d = new Date(iso)
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
      + ' · '
      + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
  }

  const ROOM_TYPES = [
    { label: t.allRooms,    value: 'all' },
    { label: t.livingRoom,  value: 'living_room' },
    { label: t.bedroom,     value: 'bedroom' },
    { label: t.workspace,   value: 'workspace' },
  ]

  const ROOM_THEMES = [
    { label: t.allThemes,          value: 'all' },
    { label: t.japandi,            value: 'japandi' },
    { label: t.koreanCozy,         value: 'korean_cozy' },
    { label: t.bohemian,           value: 'bohemian' },
    { label: t.modernMinimalist,   value: 'modern_minimalist' },
    { label: t.industrial,         value: 'industrial' },
  ]

  const filteredAndSorted = designs
    .filter(d =>
      searchQuery.trim() === '' ||
      (d.project_name ?? 'Untitled').toLowerCase().includes(searchQuery.toLowerCase())
    )
    .filter(d => {
      if (roomFilter === 'all') return true
      return d.room_type === roomFilter
    })
    .filter(d => {
      if (themeFilter === 'all') return true
      return d.theme === themeFilter
    })
    .sort((a, b) => {
      if (sortBy === 'time_created') {
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      }
      if (sortBy === 'time_oldest') {
        return new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      }
      return 0
    })

  const renderFilterDropdown = (
    filterKey: 'room' | 'theme',
    label: string,
    value: string,
    options: Array<{ label: string; value: string }>,
    onSelect: (nextValue: string) => void
  ) => {
    const selectedLabel = options.find(option => option.value === value)?.label ?? label
    const isOpen = openFilter === filterKey

    return (
      <div
        className={`filter-dropdown${isOpen ? ' open' : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="filter-dropdown-trigger"
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-label={label}
          onClick={() => {
            setOpenFilter(prev => prev === filterKey ? null : filterKey)
          }}
        >
          <span className="filter-dropdown-value">{selectedLabel}</span>
        </button>
        {isOpen && (
          <div className="filter-dropdown-menu" role="listbox" aria-label={label}>
            {options.map(option => (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={option.value === value}
                className={`filter-dropdown-option${option.value === value ? ' selected' : ''}`}
                onClick={() => {
                  onSelect(option.value)
                  setOpenFilter(null)
                }}
              >
                {option.label}
              </button>
            ))}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="profile-wrapper">
      <div className="dashboard-container">
        <aside className="sidebar">
          <div className="user-profile">
            <div className={`avatar-container${uploading ? ' uploading' : ''}`} onClick={() => !uploading && fileInputRef.current?.click()}>
              <img
                src={avatarUrl}
                alt="User Avatar"
                className="avatar"
                decoding="async"
              />
              <div className="avatar-overlay">
                <span className="avatar-overlay-text">✎</span>
              </div>
              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                className="avatar-file-input"
                title="Upload avatar"
                onChange={handleAvatarChange}
              />
            </div>
            <h2 className="username">{displayName}</h2>
            <span className="user-email">{displayEmail}</span>
          </div>

          <nav className="nav-menu" aria-label="Profile navigation">
            <a href="/profile" className="nav-item active" onClick={(e) => e.preventDefault()}>
              <span className="nav-item-icon" aria-hidden="true">H</span>
              <span>{tn.home}</span>
            </a>
            <a href="/setting" className="nav-item" onClick={(e) => { e.preventDefault(); navigate('/setting'); }}>
              <span className="nav-item-icon" aria-hidden="true">S</span>
              <span>{tn.setting}</span>
            </a>
            <a href="/upgrade" className="nav-item" onClick={(e) => { e.preventDefault(); navigate('/upgrade'); }}>
              <span className="nav-item-icon" aria-hidden="true">U</span>
              <span>{tn.upgrade}</span>
            </a>
          </nav>

          <a
            href="#"
            className="nav-item logout nav-item-logout-bottom"
            onClick={(e) => { e.preventDefault(); navigate('/'); }}
          >
            <span className="nav-item-icon" aria-hidden="true">M</span>
            <span>{tn.mainMenu}</span>
          </a>
        </aside>

        <main className="main-content">
          <div className="page-header">
            <div className="page-heading-text">
              <h1 className="page-title">{t.pageTitle}</h1>
              <p className="page-subtitle">{t.pageSubtitle}</p>
            </div>
            <div className="token-badge" aria-label={t.tokensRemaining}>
              <span className="token-badge-label">{t.tokensRemaining}</span>
              <span className="token-badge-value">{tokenDisplay}</span>
            </div>
          </div>

          {/* Search & Sort toolbar */}
          {!loadingDesigns && designs.length > 0 && (
            <div className="toolbar">
              <div className="search-wrapper">
                <svg className="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <input
                  id="design-search"
                  type="text"
                  className="search-input"
                  placeholder="Search by name…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                {searchQuery && (
                  <button className="search-clear" onClick={() => { setSearchQuery(''); setSortBy('time_created'); setThemeFilter('all'); setRoomFilter('all'); }} aria-label="Clear search">✕</button>
                )}
              </div>
              <div className="sort-wrapper">
                <button
                  id="sort-time"
                  className={`sort-btn${sortBy === 'time_created' || sortBy === 'time_oldest' ? ' active' : ''}`}
                  aria-pressed={sortBy === 'time_created' || sortBy === 'time_oldest'}
                  onClick={() => setSortBy(prev => prev === 'time_created' ? 'time_oldest' : 'time_created')}
                >
                  {sortBy === 'time_oldest' ? t.sortOldest : t.sortNewest}
                </button>
                {renderFilterDropdown('room', t.sortRoom, roomFilter, ROOM_TYPES, setRoomFilter)}
                {renderFilterDropdown('theme', t.sortTheme, themeFilter, ROOM_THEMES, setThemeFilter)}
              </div>
            </div>
          )}

          <div className="project-grid">
            {loadingDesigns ? (
              <div className="empty-design-state">{t.loadingDesigns}</div>
            ) : (
              <>
                {designs.length > 0 && (
                  <div
                    className="create-new-card"
                    onClick={() => navigate('/project/upload')}
                  >
                    <div className="plus-icon">+</div>
                    <span className="create-text">{t.createNew}</span>
                    {filteredAndSorted.length === 0 && (
                      <span className="create-subtext">{t.noResults}</span>
                    )}
                  </div>
                )}
                {filteredAndSorted.map((design) => (
                <div className="project-card" key={design.id} onClick={() => openLightbox(design)}>
                  <img
                    src={getOptimizedImageUrl(design.generated_image_url)}
                    alt={`Design ${design.id}`}
                    className="project-img zoomable"
                    loading="lazy"
                    decoding="async"
                    width={280}
                    height={200}
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />
                  <button
                    className="card-menu-btn"
                    onClick={(e) => toggleMenu(e, design.id)}
                    aria-label="More options"
                    aria-expanded={activeMenuId === design.id}
                  >
                    ⋯
                  </button>
                  {activeMenuId === design.id && (
                    <div className="card-menu-dropdown" onClick={(e) => e.stopPropagation()}>
                      <button className="card-menu-item" onClick={(e) => handleShare(e, design)}>
                        <span className="card-menu-icon" aria-hidden="true">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="18" cy="5" r="3" />
                            <circle cx="6" cy="12" r="3" />
                            <circle cx="18" cy="19" r="3" />
                            <path d="M8.6 10.7l6.8-4.4M8.6 13.3l6.8 4.4" />
                          </svg>
                        </span>
                        {t.share}
                      </button>
                      <button className="card-menu-item" onClick={(e) => handleDownload(e, design)}>
                        <span className="card-menu-icon" aria-hidden="true">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M12 3v11" />
                            <path d="M7 10l5 5 5-5" />
                            <path d="M5 21h14" />
                          </svg>
                        </span>
                        {t.download}
                      </button>
                      <button className="card-menu-item card-menu-delete" onClick={(e) => handleDelete(e, design.id)}>
                        <span className="card-menu-icon" aria-hidden="true">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M3 6h18" />
                            <path d="M8 6V4h8v2" />
                            <path d="M19 6l-1 15H6L5 6" />
                            <path d="M10 11v6M14 11v6" />
                          </svg>
                        </span>
                        {t.delete}
                      </button>
                    </div>
                  )}
                  <div className="project-meta">
                    <span className="project-name">{design.project_name || t.untitled}</span>
                    <span className="project-tags">
                      <span>{formatRoom(design.room_type)}</span>
                      <span>{formatTheme(design.theme)}</span>
                    </span>
                    <span className="project-date">{formatDate(design.created_at)}</span>
                  </div>
                </div>
              ))}
              </>
            )}
            {!loadingDesigns && designs.length === 0 && filteredAndSorted.length === 0 && (
              <div className="empty-design-state">
                <div className="empty-icon">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="18" height="18" rx="3" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <path d="M21 15l-5-5L5 21" />
                  </svg>
                </div>
                <h3 className="empty-title">{t.noDesigns}</h3>
                <p className="empty-subtitle">{t.noDesignsSub}</p>
                <button className="empty-cta" onClick={() => navigate('/project/upload')}>{t.startCreating}</button>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="delete-modal-overlay" onClick={() => !deleting && setDeleteConfirmId(null)}>
          <div className="delete-modal" onClick={(e) => e.stopPropagation()}>
            <div className="delete-modal-icon">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                <path d="M10 11v6" />
                <path d="M14 11v6" />
                <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
              </svg>
            </div>
            <h3 className="delete-modal-title">{t.deleteTitle}</h3>
            <p className="delete-modal-text">{t.deleteText}</p>
            <div className="delete-modal-actions">
              <button
                className="delete-modal-btn cancel"
                onClick={() => setDeleteConfirmId(null)}
                disabled={deleting}
              >
                {t.cancel}
              </button>
              <button
                className="delete-modal-btn confirm"
                onClick={confirmDelete}
                disabled={deleting}
              >
                {deleting ? t.deleting : t.yesDelete}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Design Saved Success Modal */}
      {showSuccessModal && (
        <div className="success-modal-overlay" onClick={() => setShowSuccessModal(false)}>
          <div className="success-modal" onClick={(e) => e.stopPropagation()}>
            <div className="success-modal-icon">
              <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
            </div>
            <h3 className="success-modal-title">{t.savedTitle}</h3>
            <p className="success-modal-text">{t.savedText}</p>
            <button
              className="success-modal-btn"
              onClick={() => setShowSuccessModal(false)}
            >
              {t.okay}
            </button>
          </div>
        </div>
      )}

      {/* Share Link Copied Modal */}
      {showShareModal && (
        <div className="share-modal-overlay" onClick={() => setShowShareModal(false)}>
          <div className="share-modal" onClick={(e) => e.stopPropagation()}>
            <div className="share-modal-icon">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
              </svg>
            </div>
            <h3 className="share-modal-title">{t.linkCopied}</h3>
            <p className="share-modal-text">{t.linkCopiedText}</p>
            <button
              className="share-modal-btn"
              onClick={() => setShowShareModal(false)}
            >
              {t.okay}
            </button>
          </div>
        </div>
      )}
      {/* Image Lightbox */}
      {previewDesign && (
        <div className="lightbox-overlay" onClick={closeLightbox}>
          <button className="lightbox-close" onClick={closeLightbox} aria-label="Close preview">✕</button>
          <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
            <img
              src={previewDesign.generated_image_url}
              alt={previewDesign.project_name || 'Design preview'}
              className="lightbox-img"
              decoding="async"
            />
            <div className="lightbox-meta">
              <input
                className="lightbox-name lightbox-name-input"
                value={lightboxProjectName}
                placeholder={t.untitled}
                aria-label="Project name"
                disabled={lightboxNameSaving}
                onChange={(e) => setLightboxProjectName(e.target.value)}
                onBlur={saveLightboxProjectName}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.currentTarget.blur()
                  }
                  if (e.key === 'Escape') {
                    setLightboxProjectName(previewDesign.project_name || '')
                    e.currentTarget.blur()
                  }
                }}
              />
              <span className="lightbox-tags">
                <span>{formatRoom(previewDesign.room_type)}</span>
                <span>{formatTheme(previewDesign.theme)}</span>
              </span>
              <span className="lightbox-date">{formatDate(previewDesign.created_at)}</span>
            </div>
            <button
              type="button"
              className="lightbox-products-toggle"
              aria-expanded={lightboxProductsOpen}
              aria-controls="lightbox-products-panel"
              onClick={handleToggleLightboxProducts}
            >
              {lightboxProductsOpen ? t.hideRecommendations : t.showRecommendations}
            </button>
            {lightboxProductsOpen && (
              <aside id="lightbox-products-panel" className="lightbox-products-panel" aria-label={t.productRecommendations}>
                <h3>{t.productRecommendations}</h3>
                {lightboxProductsLoading ? (
                  <p className="lightbox-products-state">{t.loadingRecommendations}</p>
                ) : lightboxProductsError ? (
                  <p className="lightbox-products-state error">{lightboxProductsError}</p>
                ) : lightboxProducts.length > 0 ? (
                  <div className="lightbox-products-list">
                    {lightboxProducts.map((product, index) => (
                      <article className="lightbox-product-card" key={product.id}>
                        <div className="lightbox-product-head">
                          <span className="lightbox-product-index">{index + 1}</span>
                          <div className="lightbox-product-copy">
                            <h4>{product.name_vi}</h4>
                          </div>
                        </div>
                        <div className="lightbox-product-foot">
                          <span>{product.price_vnd.toLocaleString('vi-VN')}đ</span>
                          <a href={product.affiliate_link} target="_blank" rel="noopener noreferrer">
                            {t.viewProduct}
                          </a>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <p className="lightbox-products-state">{t.noSavedRecommendations}</p>
                )}
              </aside>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
