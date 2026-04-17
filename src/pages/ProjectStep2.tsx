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

export default function ProjectStep2() {
  const navigate = useNavigate()
  const trackRef = useRef<HTMLDivElement>(null)
  const pendingConfig = getPendingConfig()
  const themeToIndexMap: Record<ThemeType, number> = {
    modern_minimalist: 0,
    korean_cozy: 1,
    indochine: 2,
    japandi: 3,
  }
  const [selectedThemeIndex, setSelectedThemeIndex] = useState<number>(
    pendingConfig ? themeToIndexMap[pendingConfig.theme] : 0,
  )
  const [roomType, setRoomType] = useState<RoomType>(pendingConfig?.roomType || 'living_room')
  const [projectName] = useState<string>(() => getPendingProjectName())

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
    { name: 'Korean Cozy', dbTheme: 'korean_cozy' as ThemeType, image: scandinavianImg },
    { name: 'Indochine', dbTheme: 'indochine' as ThemeType, image: vintageImg },
    { name: 'Japandi', dbTheme: 'japandi' as ThemeType, image: japaneseImg },
  ]

  const selectedTheme = themes[selectedThemeIndex]?.dbTheme || 'modern_minimalist'

  const handleGenerate = () => {
    if (!getPendingImage()) {
      alert('No uploaded image found. Please upload an image again.')
      navigate('/project/upload')
      return
    }

    savePendingConfig(roomType, selectedTheme)
    navigate('/project/result')
  }

  return (
    <div className="step2-wrapper">
      <a
        href="/profile"
        className="back-btn"
        onClick={(e) => { e.preventDefault(); navigate('/profile'); }}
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
            <select className="custom-select" defaultValue="">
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
              onChange={(e) => setRoomType(e.target.value as RoomType)}
            >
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

        <button className="btn-generate" onClick={handleGenerate}>GENERATE DESIGN ✨</button>

      </div>
    </div>
  )
}


