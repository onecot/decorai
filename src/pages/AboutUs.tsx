import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import './AboutUs.css'
import { useLanguage } from '../contexts/LanguageContext'
import { translations } from '../i18n/translations'

export default function AboutUs() {
  const navigate = useNavigate()
  const { lang } = useLanguage()
  const t = translations[lang].about

  // Apply saved theme on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme')
    if (savedTheme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark')
    }
  }, [])

  return (
    <div className="about-wrapper">
      <a href="/" onClick={(e) => { e.preventDefault(); navigate('/'); }} className="back-btn"><span className="back-icon">←</span> {t.backHome.replace('← ', '')}</a>

      <div className="about-container">

        <header className="page-header">
          <h1>{t.headline} <i>DecorAI</i></h1>
          <p>{t.intro}</p>
        </header>

        <div className="values-grid">
          <div className="value-card">
            <div className="value-icon">🌌</div>
            <h3>{t.card1Title}</h3>
            <p>{t.card1Desc}</p>
          </div>

          <div className="value-card">
            <div className="value-icon">⚡</div>
            <h3>{t.card2Title}</h3>
            <p>{t.card2Desc}</p>
          </div>

          <div className="value-card">
            <div className="value-icon">💡</div>
            <h3>{t.card3Title}</h3>
            <p>{t.card3Desc}</p>
          </div>
        </div>

        <section className="team-section">
          <h2>{t.teamTitle}</h2>
          <p>{t.teamDesc}</p>
        </section>

      </div>
    </div>
  )
}
