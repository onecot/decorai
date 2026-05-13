import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import './Setting.css'
import { supabase } from '../config/supabase'
import type { User } from '@supabase/supabase-js'
import { useLanguage } from '../contexts/LanguageContext'
import { translations } from '../i18n/translations'

export default function Setting() {
  const navigate = useNavigate()
  const { lang, setLang } = useLanguage()
  const t = translations[lang]
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const defaultAvatar = '/images/DefaultAvatar.jpg'
  const [avatarUrl, setAvatarUrl] = useState(defaultAvatar)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Theme state - load from localStorage
  const [isDark, setIsDark] = useState(() => {
    return localStorage.getItem('theme') === 'dark'
  })

  // Apply theme to document
  useEffect(() => {
    if (isDark) {
      document.documentElement.setAttribute('data-theme', 'dark')
      localStorage.setItem('theme', 'dark')
    } else {
      document.documentElement.removeAttribute('data-theme')
      localStorage.setItem('theme', 'light')
    }
  }, [isDark])

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !user) return

    const reader = new FileReader()
    reader.onloadend = () => {
      const base64 = reader.result as string
      localStorage.setItem(`avatar_${user.id}`, base64)
      setAvatarUrl(base64)
    }
    reader.readAsDataURL(file)
  }

  useEffect(() => {
    let mounted = true

    supabase.auth.getUser().then(({ data }) => {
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
      }
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [navigate])

  if (loading) return null

  const displayName = user?.user_metadata?.display_name || user?.email?.split('@')[0] || 'User'
  const displayEmail = user?.email || 'No email'

  return (
    <div className="setting-wrapper">
      <div className="dashboard-container">
        <aside className="sidebar">
          <div className="user-profile">
            <div className="avatar-container" onClick={() => fileInputRef.current?.click()}>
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

          <nav className="nav-menu" aria-label="Settings navigation">
            <a href="/profile" className="nav-item" onClick={(e) => { e.preventDefault(); navigate('/profile'); }}>
              <span className="nav-item-icon" aria-hidden="true">H</span>
              <span>{t.nav.home}</span>
            </a>
            <a href="/setting" className="nav-item active" onClick={(e) => e.preventDefault()}>
              <span className="nav-item-icon" aria-hidden="true">S</span>
              <span>{t.nav.setting}</span>
            </a>
            <a href="/upgrade" className="nav-item" onClick={(e) => { e.preventDefault(); navigate('/upgrade'); }}>
              <span className="nav-item-icon" aria-hidden="true">U</span>
              <span>{t.nav.upgrade}</span>
            </a>
          </nav>

          <a
            href="#"
            className="nav-item logout nav-item-logout-bottom"
            onClick={(e) => { e.preventDefault(); navigate('/'); }}
          >
            <span className="nav-item-icon" aria-hidden="true">M</span>
            <span>{t.nav.mainMenu}</span>
          </a>
        </aside>

        <main className="main-content">
          <div className="page-header">
            <h1 className="page-title">{t.settings.title}</h1>
            <p className="page-subtitle">{t.settings.subtitle}</p>
          </div>

          <div className="settings-list">
            {/* Theme Toggle */}
            <div className="setting-card">
              <div className="setting-info">
                <div className="setting-icon">{isDark ? '🌙' : '☀️'}</div>
                <div>
                  <h3 className="setting-label">{t.appearance.label}</h3>
                  <p className="setting-description">
                    {isDark ? t.appearance.darkOn : t.appearance.darkOff}
                  </p>
                </div>
              </div>
              <div
                className={`toggle-switch ${isDark ? 'active' : ''}`}
                onClick={() => setIsDark(!isDark)}
              >
                <div className="toggle-knob" />
              </div>
            </div>

            {/* Language Picker */}
            <div className="setting-card">
              <div className="setting-info">
                <div className="setting-icon">🌐</div>
                <div>
                  <h3 className="setting-label">{t.language.label}</h3>
                  <p className="setting-description">{t.language.description}</p>
                </div>
              </div>
              <div className="lang-picker">
                <button
                  className={`lang-btn ${lang === 'en' ? 'lang-btn--active' : ''}`}
                  onClick={() => setLang('en')}
                >
                  🇬🇧 EN
                </button>
                <button
                  className={`lang-btn ${lang === 'vi' ? 'lang-btn--active' : ''}`}
                  onClick={() => setLang('vi')}
                >
                  🇻🇳 VI
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
