import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './ProjectStep2.css'
import type { RoomType, ThemeType } from '../types/database'
import {
  getPendingConfig,
  getPendingImage,
  getPendingProjectName,
  savePendingConfig,
} from '../services/projectDraftService'

// Import your theme images here:
import minimalistImg from '../assets/themes/minimalist.jpg'
import scandinavianImg from '../assets/themes/scandinavian.jpg'
import vintageImg from '../assets/themes/vintage.jpg'
import japaneseImg from '../assets/themes/japanese.jpg'
import luxuryImg from '../assets/themes/luxury.jpg'
import industrialImg from '../assets/themes/industrial.jpg'

export default function ProjectStep2() {
  const navigate = useNavigate()
  const trackRef = useRef<HTMLDivElement>(null)
  const pendingConfig = getPendingConfig()
  const themeToIndexMap: Partial<Record<ThemeType, number>> = {
    modern_minimalist: 0,
    scandinavian: 1,
    vintage: 2,
    japanese: 3,
    luxury: 4,
    industrial: 5,
  }
  const [selectedThemeIndex, setSelectedThemeIndex] = useState<number>(
    pendingConfig ? (themeToIndexMap[pendingConfig.theme] ?? 0) : 0,
  )
  const [roomType, setRoomType] = useState<RoomType | ''>('')
  const [quality, setQuality] = useState('')
  const [configError, setConfigError] = useState('')
  const [projectName] = useState<string>(() => getPendingProjectName())
  const [showHomeConfirm, setShowHomeConfirm] = useState(false)

  const scrollCarousel = (offset: number) => {
    if (trackRef.current) {
      trackRef.current.scrollBy({
        left: offset,
        behavior: 'smooth'
      })
    }
  }

  // Each theme has a name and an optional image.
  // To add images: put your .jpg/.png files in src/assets/themes/,
  // uncomment the imports above, then set the image property below.
  const themes = [
    { name: 'Modern Minimalist', dbTheme: 'modern_minimalist' as ThemeType, image: minimalistImg },
    { name: 'Scandinavian', dbTheme: 'scandinavian' as ThemeType, image: scandinavianImg },
    { name: 'Vintage', dbTheme: 'vintage' as ThemeType, image: vintageImg },
    { name: 'Japanese', dbTheme: 'japanese' as ThemeType, image: japaneseImg },
    { name: 'Luxury', dbTheme: 'luxury' as ThemeType, image: luxuryImg},
    { name: 'Industrial', dbTheme: 'industrial' as ThemeType, image: industrialImg},
  ]

  const selectedTheme = themes[selectedThemeIndex]?.dbTheme || 'modern_minimalist'

  const handleGenerate = () => {
    if (!getPendingImage()) {
      alert('No uploaded image found. Please upload an image again.')
      navigate('/project/upload')
      return
    }

    const errors: string[] = []
    if (!quality) errors.push('Quality Preferences')
    if (!roomType) errors.push('Room Type')
    if (errors.length > 0) {
      setConfigError(`Please select: ${errors.join(', ')}`)
      return
    }
    setConfigError('')

    savePendingConfig(roomType as RoomType, selectedTheme)
    navigate('/project/result')
  }

  return (
    <div className="step2-wrapper">
      <a
        href="/profile"
        className="back-btn"
        onClick={(e) => { e.preventDefault(); setShowHomeConfirm(true) }}
      >
        <span className="back-icon">←</span> Home
      </a>

      <div className="workspace-card">

        <div className="project-header">
          <div className="pen-icon">✏️</div>
          <input type="text" className="project-name-input" value={projectName} readOnly />
        </div>

        <div className="step-indicator">
          <div className="step-number">2</div>
          <div className="step-title">CONFIGURATION</div>
        </div>

        <div className="config-form">
          <div className="custom-select-wrapper">
            <select
              className="custom-select"
              value={quality}
              onChange={(e) => { setQuality(e.target.value); setConfigError('') }}
            >
              <option value="" disabled>SELECT QUALITY PREFERENCES</option>
              <option value="standard">Standard (1 Token)</option>
              <option value="high">High Definition (2 Tokens)</option>
              <option value="4k">4K Ultra (3 Tokens)</option>
            </select>
          </div>

          <div className="custom-select-wrapper">
            <select
              className="custom-select"
              value={roomType}
              onChange={(e) => { setRoomType(e.target.value as RoomType); setConfigError('') }}
            >
              <option value="" disabled>SELECT ROOM TYPE</option>
              <option value="living_room">Living Room</option>
              <option value="bedroom">Bedroom</option>
              <option value="workspace">Workspace</option>
            </select>
          </div>
        </div>

        {/* Theme selection via carousel */}
        <div className="theme-section-label">
          SELECT ROOM THEME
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
                  <img src={theme.image} alt={theme.name} className="theme-item-img" />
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

        <button className="btn-generate" onClick={handleGenerate}>GENERATE DESIGN ✨</button>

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
            <h3 className="recreate-modal-title">Go back to Home?</h3>
            <p className="recreate-modal-text">Your current progress will be lost. Are you sure you want to leave?</p>
            <div className="recreate-modal-actions">
              <button className="recreate-modal-btn cancel" onClick={() => setShowHomeConfirm(false)}>Stay Here</button>
              <button className="recreate-modal-btn confirm" onClick={() => navigate('/profile')}>Yes, Go Home</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}


