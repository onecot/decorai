import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './ProjectStep2.css'
import type { RoomType, ThemeType, ColorPalette, GenerationQuality } from '../types/database'
import {
  getPendingConfig,
  getPendingImage,
  getPendingProjectName,
  savePendingConfig,
} from '../services/projectDraftService'
import { getUserTokensRemaining } from '../services/paymentService'
import { useLanguage } from '../contexts/LanguageContext'
import { translations } from '../i18n/translations'

// Theme images
import minimalistImg from '../assets/themes/minimalist.jpg'
import koreanCozyImg from '../assets/themes/korean_cozy.png'
import bohemianImg from '../assets/themes/bohemian.jpg'
import japandiImg from '../assets/themes/japanese.jpg'
import industrialImg from '../assets/themes/industrial.jpg'

type SelectKey = 'quality' | 'room' | 'color'
type SelectOption<T extends string> = {
  label: string
  value: T
}

export default function ProjectStep2() {
  const navigate = useNavigate()
  const { lang } = useLanguage()
  const t = translations[lang].step2
  const trackRef = useRef<HTMLDivElement>(null)
  const pendingConfig = getPendingConfig()
  const themeToIndexMap: Partial<Record<ThemeType, number>> = {
    japandi: 0,
    korean_cozy: 1,
    bohemian: 2,
    modern_minimalist: 3,
    industrial: 4,
  }
  const [selectedThemeIndex, setSelectedThemeIndex] = useState<number>(
    pendingConfig ? (themeToIndexMap[pendingConfig.theme] ?? 0) : 0,
  )
  const [roomType, setRoomType] = useState<RoomType | ''>(pendingConfig?.roomType ?? '')
  const [colorPalette, setColorPalette] = useState<ColorPalette | ''>(pendingConfig?.colorPalette ?? '')
  const [quality, setQuality] = useState<GenerationQuality | ''>('')
  const [configError, setConfigError] = useState('')
  const [projectName] = useState<string>(() => getPendingProjectName())
  const [showHomeConfirm, setShowHomeConfirm] = useState(false)
  const [tokensRemaining, setTokensRemaining] = useState<number | null>(null)
  const [openSelect, setOpenSelect] = useState<SelectKey | null>(null)

  useEffect(() => {
    let mounted = true
    getUserTokensRemaining()
      .then((tokens) => {
        if (mounted) setTokensRemaining(tokens)
      })
      .catch(() => {
        if (mounted) setTokensRemaining(0)
      })
    return () => {
      mounted = false
    }
  }, [])

  const scrollCarousel = (offset: number) => {
    if (trackRef.current) {
      trackRef.current.scrollBy({
        left: offset,
        behavior: 'smooth'
      })
    }
  }

  const themes = [
    { name: 'Japandi', dbTheme: 'japandi' as ThemeType, image: japandiImg },
    { name: 'Korean Cozy', dbTheme: 'korean_cozy' as ThemeType, image: koreanCozyImg },
    { name: 'Bohemian', dbTheme: 'bohemian' as ThemeType, image: bohemianImg },
    { name: 'Modern Minimalist', dbTheme: 'modern_minimalist' as ThemeType, image: minimalistImg },
    { name: 'Industrial', dbTheme: 'industrial' as ThemeType, image: industrialImg },
  ]

  const qualityOptions: SelectOption<GenerationQuality>[] = [
    { label: t.standard, value: 'standard' },
    { label: t.highDef, value: 'high' },
    { label: t.ultra4k, value: '4k' },
  ]

  const roomOptions: SelectOption<RoomType>[] = [
    { label: t.livingRoom, value: 'living_room' },
    { label: t.bedroom, value: 'bedroom' },
    { label: t.workspace, value: 'workspace' },
  ]

  const colorOptions: SelectOption<ColorPalette>[] = [
    { label: 'Warm Wood', value: 'warm_wood' },
    { label: 'Beige / Cream', value: 'beige_cream' },
    { label: 'Sage Green', value: 'sage_green' },
    { label: 'Monochrome', value: 'monochrome' },
    { label: 'Pastel', value: 'pastel' },
  ]

  const selectedTheme = themes[selectedThemeIndex]?.dbTheme || 'japandi'
  const tokenDisplay = tokensRemaining === null ? '...' : tokensRemaining === 999 ? '∞' : tokensRemaining.toString()

  const renderDropdown = <T extends string>(
    key: SelectKey,
    placeholder: string,
    value: T | '',
    options: SelectOption<T>[],
    onSelect: (nextValue: T) => void,
  ) => {
    const selected = options.find((option) => option.value === value)
    const isOpen = openSelect === key

    return (
      <div className={`custom-select-wrapper${isOpen ? ' open' : ''}`}>
        <button
          type="button"
          className={`custom-select-trigger${selected ? ' has-value' : ''}`}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          onClick={() => setOpenSelect(isOpen ? null : key)}
        >
          <span>{selected?.label ?? placeholder}</span>
        </button>
        {isOpen && (
          <div className="custom-select-menu" role="listbox">
            {options.map((option) => (
              <button
                key={option.value}
                type="button"
                className={`custom-select-option${option.value === value ? ' selected' : ''}`}
                role="option"
                aria-selected={option.value === value}
                onClick={() => {
                  onSelect(option.value)
                  setConfigError('')
                  setOpenSelect(null)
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

  const handleGenerate = () => {
    if (!getPendingImage()) {
      alert('No uploaded image found. Please upload an image again.')
      navigate('/project/upload')
      return
    }

    const errors: string[] = []
    if (!quality) errors.push('Quality Preferences')
    if (!roomType) errors.push('Room Type')
    if (!colorPalette) errors.push('Color Palette')
    if (errors.length > 0) {
      setConfigError(`${t.pleaseSelect} ${errors.join(', ')}`)
      return
    }
    setConfigError('')

    savePendingConfig(
      roomType as RoomType,
      selectedTheme,
      colorPalette as ColorPalette,
      quality as GenerationQuality,
    )
    navigate('/project/result')
  }

  return (
    <div className="step2-wrapper">
      <a
        href="/profile"
        className="back-btn"
        onClick={(e) => { e.preventDefault(); setShowHomeConfirm(true) }}
      >
        <span className="back-icon">←</span> {t.backHome.replace('← ', '')}
      </a>

      <div className="workspace-card">

        <div className="project-header">
          <div className="pen-icon">✏️</div>
          <input
            type="text"
            className="project-name-input"
            value={projectName}
            readOnly
            title="Project name"
          />
          <div className="step2-token-badge" aria-label={t.tokensRemaining}>
            <span className="step2-token-label">{t.tokensRemaining}</span>
            <span className="step2-token-value">{tokenDisplay}</span>
          </div>
        </div>

        <div className="step-indicator">
          <div className="step-number">2</div>
          <div className="step-title">{t.stepTitle}</div>
        </div>

        <div className="config-form">
          {renderDropdown('quality', t.selectQuality, quality, qualityOptions, setQuality)}
          {renderDropdown('room', t.selectRoom, roomType, roomOptions, setRoomType)}
          {renderDropdown('color', t.selectColorPalette, colorPalette, colorOptions, setColorPalette)}
        </div>

        {/* Theme selection via carousel */}
        <div className="theme-section-label">
          {t.selectTheme}
          {selectedThemeIndex !== null && (
            <span className="selected-theme-name">— {themes[selectedThemeIndex].name}</span>
          )}
        </div>

        <div className="carousel-container">
          <button className="nav-btn btn-prev" onClick={() => scrollCarousel(-200)}>‹</button>

          <div className="carousel-track" ref={trackRef}>
            {themes.map((theme, index) => (
              <div
                key={index}
                className={`theme-item ${selectedThemeIndex === index ? 'selected' : ''}`}
                onClick={() => setSelectedThemeIndex(index)}
              >
                {theme.image && (
                  <img src={theme.image} alt={theme.name} className="theme-item-img" loading="lazy" decoding="async" />
                )}
                <span className="theme-item-label">{theme.name}</span>
              </div>
            ))}
          </div>

          <button className="nav-btn btn-next" onClick={() => scrollCarousel(200)}>›</button>
        </div>

        {configError && (
          <div className="config-error">{configError}</div>
        )}

        <button className="btn-generate" onClick={handleGenerate}>{t.generate}</button>

      </div>

      {/* Home Confirmation Modal */}
      {showHomeConfirm && (
        <div className="recreate-modal-overlay" onClick={() => setShowHomeConfirm(false)}>
          <div className="recreate-modal" onClick={(e) => e.stopPropagation()}>
            <div className="recreate-modal-icon">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
            </div>
            <h3 className="recreate-modal-title">{t.goHomeTitle}</h3>
            <p className="recreate-modal-text">{t.goHomeText}</p>
            <div className="recreate-modal-actions">
              <button className="recreate-modal-btn cancel" onClick={() => setShowHomeConfirm(false)}>{t.stayHere}</button>
              <button className="recreate-modal-btn confirm" onClick={() => navigate('/profile')}>{t.yesGoHome}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
