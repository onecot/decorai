import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import './ProjectStep1.css'
import {
  getPendingImage,
  getPendingProjectName,
  savePendingImage,
  savePendingProjectName,
} from '../services/projectDraftService'

export default function ProjectStep1() {
  const navigate = useNavigate()
  const [imageUrl, setImageUrl] = useState<string | null>(() => getPendingImage())
  const [projectName, setProjectName] = useState<string>(() => getPendingProjectName())
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onloadend = () => {
      const result = reader.result as string
      setImageUrl(result)
      savePendingImage(result)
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
      alert('Please upload an image first.')
      return
    }

    savePendingProjectName(projectName.trim() || 'PROJECT NAME')
    navigate('/project/config')
  }

  return (
    <div className="step1-wrapper">
      <a
        href="/profile"
        className="back-btn"
        onClick={(e) => { e.preventDefault(); navigate('/profile'); }}
      >
        <span className="back-icon">←</span> Home
      </a>

      {/* Hidden file input shared by both triggers */}
      <input
        type="file"
        ref={fileInputRef}
        accept="image/*"
        style={{ display: 'none' }}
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
              placeholder="Enter project name..."
              onChange={(e) => setProjectName(e.target.value)}
            />
          </div>

          <div className="step-indicator">
            <div className="step-number">1</div>
            <div className="step-title">UPLOAD</div>
          </div>

          {/* Small upload box — clickable only when no image */}
          <div
            className={`upload-box small-upload ${imageUrl ? 'has-image' : ''}`}
            onClick={!imageUrl ? openFilePicker : undefined}
          >
            {imageUrl ? (
              <img src={imageUrl} alt="Uploaded preview" className="preview-img" />
            ) : (
              <div className="plus-icon">+</div>
            )}
          </div>

          <div className="action-buttons">
            <button className="btn btn-change" onClick={openFilePicker}>CHANGE</button>
            <button className="btn btn-confirm" onClick={handleConfirm}>CONFIRM</button>
          </div>
        </div>

        <div className="right-panel">
          {/* Large preview — clickable only when no image */}
          <div
            className={`upload-box large-preview ${imageUrl ? 'has-image' : ''}`}
            onClick={!imageUrl ? openFilePicker : undefined}
          >
            {imageUrl ? (
              <img src={imageUrl} alt="Uploaded full preview" className="preview-img" />
            ) : (
              <>
                <div className="plus-icon">+</div>
                <p>Click to upload or drag and drop your image here</p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
