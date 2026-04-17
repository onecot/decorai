import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import './Profile.css'
import { supabase } from '../config/supabase'
import type { User } from '@supabase/supabase-js'
import { getMyDesigns } from '../services/designService'
import type { Design } from '../types/database'

export default function Profile() {
  const navigate = useNavigate()
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const defaultAvatar = 'https://i.pinimg.com/736x/21/df/b6/21dfb68d277b53de2b4db1b3ce8b4dc5.jpg'
  const [avatarUrl, setAvatarUrl] = useState(defaultAvatar)
  const [uploading, setUploading] = useState(false)
  const [designs, setDesigns] = useState<Design[]>([])
  const [loadingDesigns, setLoadingDesigns] = useState(true)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const loadDesignHistory = async () => {
    try {
      setLoadingDesigns(true)
      const myDesigns = await getMyDesigns()
      setDesigns(myDesigns)
    } catch (error) {
      console.error('Failed to load design history:', error)
      setDesigns([])
    } finally {
      setLoadingDesigns(false)
    }
  }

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
        await loadDesignHistory()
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
        loadDesignHistory()
      }
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [navigate])

  // Apply saved theme on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme')
    if (savedTheme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark')
    }
  }, [])

  if (loading) return null

  const displayName = user?.user_metadata?.display_name || user?.email?.split('@')[0] || 'User'
  const displayEmail = user?.email || 'No email'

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
            <a href="/profile" className="nav-item active" onClick={(e) => e.preventDefault()}>HOME</a>
            <a href="/setting" className="nav-item" onClick={(e) => { e.preventDefault(); navigate('/setting'); }}>SETTING</a>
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
            <h1 className="page-title">Home</h1>
            <p className="page-subtitle">Your Design Projects</p>
          </div>

          <div className="project-grid">
            {loadingDesigns ? (
              <div className="empty-design-state">Loading your designs...</div>
            ) : (
              designs.map((design) => (
                <div className="project-card" key={design.id}>
                  <img
                    src={design.generated_image_url}
                    alt={`Design ${design.id}`}
                    className="project-img"
                  />
                  <div className="project-meta">
                    <span>{formatRoom(design.room_type)}</span>
                    <span>{formatTheme(design.theme)}</span>
                  </div>
                </div>
              ))
            )}

            {!loadingDesigns && designs.length === 0 && (
              <div className="empty-design-state">No saved designs yet. Create your first design now.</div>
            )}

            <div 
              className="create-new-card" 
              onClick={() => navigate('/project/upload')}
            >
              <div className="plus-icon">+</div>
              <span className="create-text">Create New</span>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

