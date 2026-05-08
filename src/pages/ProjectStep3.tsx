import { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import './ProjectStep3.css'
import { createDesign, uploadDesignImageToBucket } from '../services/designService'
import { getActiveProductsByContext } from '../services/productService'
import { clearPendingDraft, getPendingDraft } from '../services/projectDraftService'
import { generateDesign, checkAIStatus } from '../services/aiService'
import type { Product } from '../types/database'

const activeGenerationKeys = new Set<string>()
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
  const [generatedImage, setGeneratedImage] = useState<string | null>(null)
  const [projectName, setProjectName] = useState('PROJECT NAME')
  const [showRecreateConfirm, setShowRecreateConfirm] = useState(false)
  const [showHomeConfirm, setShowHomeConfirm] = useState(false)
  const [matchedProducts, setMatchedProducts] = useState<Product[]>([])

  // AI generation state
  const [generating, setGenerating] = useState(false)
  const [genError, setGenError] = useState<string | null>(null)

  const furnitureList = matchedProducts.map(
    (p, i) => `${i + 1}. ${p.name_vi}`
  )

  const copyToClipboard = () => {
    const textToCopy = 'Furniture List:\n' + furnitureList.join('\n')

    navigator.clipboard.writeText(textToCopy).then(() => {
      setCopied(true)
      setTimeout(() => {
        setCopied(false)
      }, 2000)
    }).catch(err => {
      console.error('Failed to copy text: ', err)
    })
  }

  const runGeneration = useCallback(async () => {
    const pendingDraft = getPendingDraft()
    if (!pendingDraft) {
      alert('Missing project data. Please start again from upload step.')
      navigate('/project/upload')
      return
    }

    const generationKey = [
      pendingDraft.imageDataUrl,
      pendingDraft.projectName,
      pendingDraft.roomType,
      pendingDraft.theme,
      pendingDraft.colorPalette,
    ].join('|')

    if (activeGenerationKeys.has(generationKey)) {
      return
    }

    activeGenerationKeys.add(generationKey)

    setPreviewImage(pendingDraft.imageDataUrl)
    setProjectName(pendingDraft.projectName)
    setGenerating(true)
    setGenError(null)

    try {
      // 1. Check AI server status
      const isOnline = await checkAIStatus()
      if (!isOnline) {
        setGenError('AI Server is offline. Please check that your Colab/Kaggle notebook is running and the ngrok URL is correct in .env')
        setGenerating(false)
        return
      }

      // 2. Fetch matching products from Supabase
      const products = await getActiveProductsByContext(
        pendingDraft.roomType,
        pendingDraft.theme,
        4,
      )
      setMatchedProducts(products)

      // 3. Generate design via AI
      const result = await generateDesign({
        imageDataUrl: pendingDraft.imageDataUrl,
        roomType: pendingDraft.roomType,
        theme: pendingDraft.theme,
        colorPalette: pendingDraft.colorPalette,
        products,
      })

      setGeneratedImage(result.generatedImageDataUrl)
    } catch (err: any) {
      console.error('AI generation failed:', err)
      setGenError(err?.message || 'Failed to generate design. Please try again.')
    } finally {
      activeGenerationKeys.delete(generationKey)
      setGenerating(false)
    }
  }, [navigate])

  useEffect(() => {
    runGeneration()
  }, [runGeneration])

  const handleSave = async () => {
    const pendingDraft = getPendingDraft()
    if (!pendingDraft) {
      alert('Missing project data. Please start again from upload step.')
      navigate('/project/upload')
      return
    }

    if (!generatedImage) {
      alert('No generated image to save.')
      return
    }

    if (saving) return

    try {
      setSaving(true)
      setSaveMessage(t.saving)

      const originalImageUrl = await uploadDesignImageToBucket('original-images', pendingDraft.imageDataUrl)
      const generatedImageUrl = await uploadDesignImageToBucket('generated-images', generatedImage)

      const design = await createDesign({
        project_name: pendingDraft.projectName,
        original_image_url: originalImageUrl,
        generated_image_url: generatedImageUrl,
        room_type: pendingDraft.roomType,
        theme: pendingDraft.theme,
        color_palette: pendingDraft.colorPalette,
        product_ids: matchedProducts.map((product) => product.id),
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

  // Display image: generated if available, otherwise original
  const displayImage = generatedImage || previewImage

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
                {/* AI Generation Status */}
                {generating && (
                  <div className="furniture-card">
                    <h3>🧠 AI is designing your room...</h3>
                    <p style={{ color: '#888', fontSize: '0.9rem' }}>
                      This may take 5–15 seconds. Please wait.
                    </p>
                    <div className="ai-loading-bar">
                      <div className="ai-loading-bar-fill"></div>
                    </div>
                  </div>
                )}

                {/* Error State */}
                {genError && !generating && (
                  <div className="furniture-card">
                    <h3>⚠️ Generation Failed</h3>
                    <p style={{ color: '#e74c3c', fontSize: '0.9rem' }}>{genError}</p>
                    <button className="btn-recreate" onClick={runGeneration}>🔄 Retry</button>
                  </div>
                )}

                {/* Product List (after generation) */}
                {!generating && !genError && (
                  <div className="furniture-card">
                    <h3>{t.identifiedItems}</h3>
                    {matchedProducts.length > 0 ? (
                      <>
                        <ul className="furniture-list">
                          {matchedProducts.map((p, index) => (
                            <li key={p.id}>
                              <strong>{index + 1}.</strong>{' '}
                              <a href={p.affiliate_link} target="_blank" rel="noopener noreferrer">
                                {p.name_vi}
                              </a>{' '}
                              <span style={{ color: '#888', fontSize: '0.85rem' }}>
                                ({p.price_vnd.toLocaleString('vi-VN')}đ)
                              </span>
                            </li>
                          ))}
                        </ul>
                        <button 
                          className="btn-copy" 
                          onClick={copyToClipboard}
                          style={copied ? { backgroundColor: 'rgba(82, 97, 107, 0.1)' } : {}}
                        >
                          {copied ? t.copied : t.copyList}
                        </button>
                      </>
                    ) : (
                      <p style={{ color: '#888', fontSize: '0.9rem' }}>
                        💡 No matching products found for this room & theme combo yet.
                      </p>
                    )}
                  </div>
                )}

                {!saved && !saving && !generating && generatedImage && (
                  <button className="btn-recreate" onClick={() => setShowRecreateConfirm(true)}>{t.recreate}</button>
                )}
            </div>

            <div className="right-panel">
              <div className="image-container">
                {displayImage && (
                  <img
                    src={displayImage}
                    alt="Design preview"
                    className="design-preview-img"
                  />
                )}
                {generating && (
                  <div className="ai-overlay">
                    <div className="ai-spinner"></div>
                    <span>Generating...</span>
                  </div>
                )}
                {!generating && generatedImage && (
                  <button className="btn-save" onClick={handleSave} disabled={saving}>{saving ? t.saving : t.saveDesign}</button>
                )}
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
