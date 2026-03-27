import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './ProjectStep2.css'

export default function ProjectStep2() {
  const navigate = useNavigate()
  const trackRef = useRef<HTMLDivElement>(null)
  const [selectedThemeIndex, setSelectedThemeIndex] = useState<number>(2) // Default element (IMG 3 based on HTML)
  const [themeSelectValue, setThemeSelectValue] = useState("")

  const scrollCarousel = (offset: number) => {
    if (trackRef.current) {
      trackRef.current.scrollBy({
        left: offset,
        behavior: 'smooth'
      })
    }
  }

  const themes = ['IMG 1', 'IMG 2', 'IMG 3', 'IMG 4', 'IMG 5', 'IMG 6', 'IMG 7']

  return (
    <div className="step2-wrapper">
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

            <div className="custom-select-wrapper">
                <select 
                  className="custom-select" 
                  id="theme-select" 
                  value={themeSelectValue} 
                  onChange={(e) => setThemeSelectValue(e.target.value)}
                >
                    <option value="" disabled>SELECT ROOM THEME</option>
                    <option value="minimalist">Minimalist</option>
                    <option value="scandinavian">Scandinavian</option>
                    <option value="vintage">Vintage / Retro</option>
                    <option value="industrial">Industrial</option>
                    <option value="bohemian">Bohemian</option>
                    <option value="modern">Modern Luxury</option>
                </select>
            </div>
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
                    {theme}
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
