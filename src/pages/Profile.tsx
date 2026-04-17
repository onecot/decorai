import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import './Profile.css'
import { auth } from '../config/firebase'
import { onAuthStateChanged } from 'firebase/auth'
import type { User } from 'firebase/auth'

export default function Profile() {
  const navigate = useNavigate()
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const defaultAvatar = 'https://i.pinimg.com/736x/21/df/b6/21dfb68d277b53de2b4db1b3ce8b4dc5.jpg'
  const [avatarUrl, setAvatarUrl] = useState(defaultAvatar)
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !user) return

    setUploading(true)
    const reader = new FileReader()
    reader.onloadend = () => {
      const base64 = reader.result as string
      // Save to localStorage keyed by user ID
      localStorage.setItem(`avatar_${user.uid}`, base64)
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
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (!currentUser) {
        navigate('/login')
      } else {
        setUser(currentUser)
        const savedAvatar = localStorage.getItem(`avatar_${currentUser.uid}`)
        if (savedAvatar) {
          setAvatarUrl(savedAvatar)
        }
      }
      setLoading(false)
    })
    return () => unsubscribe()
  }, [navigate])

  // Apply saved theme on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme')
    if (savedTheme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark')
    }
  }, [])

  if (loading) return null

  const displayName = user?.displayName || user?.email?.split('@')[0] || 'User'
  const displayEmail = user?.email || 'No email'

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
            <div className="project-card">
              <img 
                src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=600&auto=format&fit=crop" 
                alt="Project 1" 
                className="project-img" 
              />
            </div>

            <div className="project-card">
              <img 
                src="https://images.unsplash.com/photo-1554995207-c18c203602cb?q=80&w=600&auto=format&fit=crop" 
                alt="Project 2" 
                className="project-img" 
              />
            </div>

            <div className="project-card">
              <img 
                src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=600&auto=format&fit=crop" 
                alt="Project 3" 
                className="project-img" 
              />
            </div>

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

