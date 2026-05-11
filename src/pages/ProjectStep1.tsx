import { useRef, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import './ProjectStep1.css'
import {
  clearPendingDraft,
  savePendingImage,
  savePendingProjectName,
} from '../services/projectDraftService'
import { useLanguage } from '../contexts/LanguageContext'
import { translations } from '../i18n/translations'

export default function ProjectStep1() {
  const navigate = useNavigate()
  const { lang } = useLanguage()
  const t = translations[lang].step1
  // Always start fresh — clear any leftover draft from a previous session
  useEffect(() => {
    clearPendingDraft()
  }, [])

  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [projectName, setProjectName] = useState<string>('')
  const [uploadError, setUploadError] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [showHomeConfirm, setShowHomeConfirm] = useState(false)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onloadend = () => {
      const result = reader.result as string
      setImageUrl(result)
      savePendingImage(result)
      setUploadError('')
    }
    reader.readAsDataURL(file)

    // Reset the input so the same file can be re-selected if needed
    e.target.value = ''
  }

  const openFilePicker = () => {
    fileInputRef.current?.click()
  }

  const handleConfirm = () => {
    if (!imageUrl) {
      setUploadError(t.uploadError)
      return
    }
    setUploadError('')

    savePendingProjectName(projectName.trim() || 'PROJECT NAME')
    navigate('/project/config')
  }

  return (
    <div className="step1-wrapper">
      <a
        href="/profile"
        className="back-btn"
        onClick={(e) => { e.preventDefault(); setShowHomeConfirm(true) }}
      >
        <span className="back-icon">←</span> {t.backHome.replace('← ', '')}
      </a>

      {/* Hidden file input shared by both triggers */}
      <input
        type="file"
        ref={fileInputRef}
        accept="image/*"
        className="hidden-file-input"
        title="Upload room image"
        onChange={handleFileChange}
      />

      <div className="workspace-card">
        <div className="left-panel">
          <div className="project-header">
            <div className="pen-icon">✏️</div>
            <input
              type="text"
              className="project-name-input"
              value={projectName}
              placeholder={t.namePlaceholder}
              onChange={(e) => setProjectName(e.target.value)}
            />
          </div>

          <div className="step-indicator">
            <div className="step-number">1</div>
            <div className="step-title">{t.stepTitle}</div>
          </div>

          {/* Small upload box — clickable only when no image */}
          <div
            className={`upload-box small-upload ${imageUrl ? 'has-image' : ''}`}
            onClick={!imageUrl ? openFilePicker : undefined}
          >
            {imageUrl ? (
              <img src={imageUrl} alt="Uploaded preview" className="preview-img" loading="lazy" decoding="async" />
            ) : (
              <div className="plus-icon">+</div>
            )}
          </div>

          {uploadError && (
            <div className="upload-error">{uploadError}</div>
          )}

          <div className="action-buttons">
            {imageUrl && (
              <button className="btn btn-change" onClick={openFilePicker}>{t.change}</button>
            )}
            <button className="btn btn-confirm" onClick={handleConfirm}>{t.confirm}</button>
          </div>
        </div>

        <div className="right-panel">
          {/* Large preview — clickable only when no image */}
          <div
            className={`upload-box large-preview ${imageUrl ? 'has-image' : ''}`}
            onClick={!imageUrl ? openFilePicker : undefined}
          >
            {imageUrl ? (
              <img src={imageUrl} alt="Uploaded full preview" className="preview-img" loading="lazy" decoding="async" />
            ) : (
              <>
                <div className="plus-icon">+</div>
                <p>{t.uploadPrompt}</p>
              </>
            )}
          </div>
        </div>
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
