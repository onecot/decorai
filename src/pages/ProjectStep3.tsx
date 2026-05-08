import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './ProjectStep3.css'
import { createDesign, uploadDesignImageToBucket } from '../services/designService'
import { getActiveProductsByContext } from '../services/productService'
import { clearPendingDraft, getPendingDraft } from '../services/projectDraftService'
import { useLanguage } from '../contexts/LanguageContext'
import { translations } from '../i18n/translations'

export default function ProjectStep3() {
  const navigate = useNavigate()
  const { lang } = useLanguage()
  const t = translations[lang].step3
  const [copied, setCopied] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [saveMessage, setSaveMessage] = useState('')
  const [previewImage, setPreviewImage] = useState<string | null>(null)
  const [projectName, setProjectName] = useState('PROJECT NAME')
  const [showRecreateConfirm, setShowRecreateConfirm] = useState(false)
  const [showHomeConfirm, setShowHomeConfirm] = useState(false)

  const furnitureList = [
    "1. Ghế Sofa màu xám của hãng CBD",
    "2. Đèn huỳnh quang âm trần 60x60",
    "3. Giấy dán tường họa tiết vintage ám vàng",
    "4. Thảm lót sàn màu mù tạt"
  ]

  const copyToClipboard = () => {
    const textToCopy = "Furniture List:\n" + furnitureList.join('\n')

    navigator.clipboard.writeText(textToCopy).then(() => {
      setCopied(true)
      setTimeout(() => {
        setCopied(false)
      }, 2000)
    }).catch(err => {
      console.error('Failed to copy text: ', err)
    })
  }

  useEffect(() => {
    const pendingDraft = getPendingDraft()
    if (!pendingDraft) {
      alert('Missing project data. Please start again from upload step.')
      navigate('/project/upload')
      return
    }

    setPreviewImage(pendingDraft.imageDataUrl)
    setProjectName(pendingDraft.projectName)
  }, [navigate])

  const handleSave = async () => {
    const pendingDraft = getPendingDraft()
    if (!pendingDraft) {
      alert('Missing project data. Please start again from upload step.')
      navigate('/project/upload')
      return
    }

    if (saving) return

    try {
      setSaving(true)
      setSaveMessage(t.saving)

      const originalImageUrl = await uploadDesignImageToBucket('original-images', pendingDraft.imageDataUrl)
      const generatedImageUrl = await uploadDesignImageToBucket('generated-images', pendingDraft.imageDataUrl)

      const products = await getActiveProductsByContext(pendingDraft.roomType, pendingDraft.theme, 4)

      const design = await createDesign({
        project_name: pendingDraft.projectName,
        original_image_url: originalImageUrl,
        generated_image_url: generatedImageUrl,
        room_type: pendingDraft.roomType,
        theme: pendingDraft.theme,
        color_palette: null,
        product_ids: products.map((product) => product.id),
      })

      setSaveMessage(`Saved successfully. Design ID: ${design.id}`)
      setSaved(true)
      clearPendingDraft()
      setTimeout(() => navigate('/profile', { state: { designSaved: true } }), 1500)
    } catch (error: any) {
      setSaveMessage(error?.message || 'Failed to save design')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="step3-wrapper">
      <a
        href="/profile"
        className="back-btn"
        onClick={(e) => { e.preventDefault(); setShowHomeConfirm(true) }}
      >
        <span className="back-icon">←</span> {t.backHome.replace('← ', '')}
      </a>

      <div className="workspace-card">
        
        <div className="project-header">
            <div className="pen-icon">✏️</div>
          <input type="text" className="project-name-input" value={projectName} onChange={(e) => setProjectName(e.target.value)} />
        </div>

        <div className="step-indicator">
            <div className="step-number">3</div>
            <div className="step-title">{t.stepTitle}</div>
        </div>

        <div className="content-split">
            
            <div className="left-panel">
                <div className="furniture-card">
                    <h3>{t.identifiedItems}</h3>
                    <ul className="furniture-list">
                        {furnitureList.map((item, index) => (
                           <li key={index} dangerouslySetInnerHTML={{ __html: item.replace(/^(\d+\.)/, '<strong>$1</strong>') }} />
                        ))}
                    </ul>
                    <button 
                      className="btn-copy" 
                      onClick={copyToClipboard}
                      style={copied ? { backgroundColor: 'rgba(82, 97, 107, 0.1)' } : {}}
                    >
                      {copied ? t.copied : t.copyList}
                    </button>
                </div>
                
                {!saved && !saving && (
                  <button className="btn-recreate" onClick={() => setShowRecreateConfirm(true)}>{t.recreate}</button>
                )}
            </div>

            <div className="right-panel">
              <div className="image-container" style={previewImage ? { backgroundImage: `url(${previewImage})` } : undefined}>
                <button className="btn-save" onClick={handleSave} disabled={saving}>{saving ? t.saving : t.saveDesign}</button>
                </div>
              {saveMessage && <span className="token-count">{saveMessage}</span>}
                <div className="status-bar">
                    <span className="token-count">{t.tokensRemaining} 0</span>
                </div>
            </div>

        </div>

      </div>

      {/* Recreate Confirmation Modal */}
      {showRecreateConfirm && (
        <div className="recreate-modal-overlay" onClick={() => setShowRecreateConfirm(false)}>
          <div className="recreate-modal" onClick={(e) => e.stopPropagation()}>
            <div className="recreate-modal-icon">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="23 4 23 10 17 10" />
                <polyline points="1 20 1 14 7 14" />
                <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10" />
                <path d="M20.49 15a9 9 0 0 1-14.85 3.36L1 14" />
              </svg>
            </div>
            <h3 className="recreate-modal-title">{t.recreateTitle}</h3>
            <p className="recreate-modal-text">{t.recreateText}</p>
            <div className="recreate-modal-actions">
              <button
                className="recreate-modal-btn cancel"
                onClick={() => setShowRecreateConfirm(false)}
              >
                {t.noKeepIt}
              </button>
              <button
                className="recreate-modal-btn confirm"
                onClick={() => navigate('/project/config')}
              >
                {t.yesRecreate}
              </button>
            </div>
          </div>
        </div>
      )}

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
