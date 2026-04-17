import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import './Setting.css'
import { supabase } from '../config/supabase'
import type { User } from '@supabase/supabase-js'

export default function Setting() {
  const navigate = useNavigate()
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const defaultAvatar = 'https://i.pinimg.com/736x/21/df/b6/21dfb68d277b53de2b4db1b3ce8b4dc5.jpg'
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
              />
              <div className="avatar-overlay">
                <span className="avatar-overlay-text">✎</span>
              </div>
              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                style={{ display: 'none' }}
                onChange={handleAvatarChange}
              />
            </div>
            <h2 className="username">{displayName}</h2>
            <span className="user-email">{displayEmail}</span>
          </div>

          <nav className="nav-menu">
            <a href="/profile" className="nav-item" onClick={(e) => { e.preventDefault(); navigate('/profile'); }}>HOME</a>
            <a href="/setting" className="nav-item active" onClick={(e) => e.preventDefault()}>SETTING</a>
          </nav>

          <a
            href="#"
            className="nav-item logout"
            style={{ marginTop: 'auto' }}
            onClick={(e) => { e.preventDefault(); navigate('/'); }}
          >
            MAIN MENU
          </a>
        </aside>

        <main className="main-content">
          <div className="page-header">
            <h1 className="page-title">Settings</h1>
            <p className="page-subtitle">Customize your experience</p>
          </div>

          <div className="settings-list">
            {/* Theme Toggle */}
            <div className="setting-card">
              <div className="setting-info">
                <div className="setting-icon">{isDark ? '🌙' : '☀️'}</div>
                <div>
                  <h3 className="setting-label">Appearance</h3>
                  <p className="setting-description">
                    {isDark ? 'Dark mode is on — easy on the eyes.' : 'Light mode is on — bright and clean.'}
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
          </div>
        </main>
      </div>
    </div>
  )
}
