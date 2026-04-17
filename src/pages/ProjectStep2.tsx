import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './ProjectStep2.css'

// Import your theme images here:
import minimalistImg from '../assets/themes/minimalist.jpg'
import scandinavianImg from '../assets/themes/scandinavian.jpg'
import vintageImg from '../assets/themes/vintage.jpg'
import industrialImg from '../assets/themes/industrial.jpg'
import bohemianImg from '../assets/themes/bohemian.jpg'
import luxuryImg from '../assets/themes/luxury.jpg'
import japaneseImg from '../assets/themes/japanese.jpg'

export default function ProjectStep2() {
  const navigate = useNavigate()
  const trackRef = useRef<HTMLDivElement>(null)
  const [selectedThemeIndex, setSelectedThemeIndex] = useState<number | null>(null)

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
    { name: 'Minimalist', image: minimalistImg },
    { name: 'Scandinavian', image: scandinavianImg },
    { name: 'Vintage', image: vintageImg },
    { name: 'Industrial', image: industrialImg },
    { name: 'Bohemian', image: bohemianImg },
    { name: 'Modern Luxury', image: luxuryImg },
    { name: 'Japanese', image: japaneseImg },
  ]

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
          <input type="text" className="project-name-input" defaultValue="PROJECT NAME" />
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
            <select className="custom-select" defaultValue="">
              <option value="" disabled>SELECT ROOM TYPE</option>
              <option value="living">Living Room</option>
              <option value="bed">Bedroom</option>
              <option value="kitchen">Kitchen</option>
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

        <button className="btn-generate" onClick={() => navigate('/project/result')}>GENERATE DESIGN ✨</button>

      </div>
    </div>
  )
}


