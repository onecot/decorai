import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './ProjectStep3.css'
import { createDesign, uploadDesignImageToBucket } from '../services/designService'
import { getActiveProductsByContext } from '../services/productService'
import { clearPendingDraft, getPendingDraft } from '../services/projectDraftService'

export default function ProjectStep3() {
  const navigate = useNavigate()
  const [copied, setCopied] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState('')
  const [previewImage, setPreviewImage] = useState<string | null>(null)
  const [projectName, setProjectName] = useState('PROJECT NAME')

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
      setSaveMessage('Saving design...')

      const originalImageUrl = await uploadDesignImageToBucket('original-images', pendingDraft.imageDataUrl)
      const generatedImageUrl = await uploadDesignImageToBucket('generated-images', pendingDraft.imageDataUrl)

      const products = await getActiveProductsByContext(pendingDraft.roomType, pendingDraft.theme, 4)

      const design = await createDesign({
        original_image_url: originalImageUrl,
        generated_image_url: generatedImageUrl,
        room_type: pendingDraft.roomType,
        theme: pendingDraft.theme,
        color_palette: null,
        product_ids: products.map((product) => product.id),
      })

      setSaveMessage(`Saved successfully. Design ID: ${design.id}`)
      clearPendingDraft()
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
        onClick={(e) => { e.preventDefault(); navigate('/profile'); }}
      >
        <span className="back-icon">←</span> Home
      </a>

      <div className="workspace-card">
        
        <div className="project-header">
            <div className="pen-icon">✏️</div>
          <input type="text" className="project-name-input" value={projectName} onChange={(e) => setProjectName(e.target.value)} />
        </div>

        <div className="step-indicator">
            <div className="step-number">3</div>
            <div className="step-title">FINAL DESIGN</div>
        </div>

        <div className="content-split">
            
            <div className="left-panel">
                <div className="furniture-card">
                    <h3>Identified Items</h3>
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
                      {copied ? "✅ Copied!" : "📋 Copy List"}
                    </button>
                </div>
                
                <button className="btn-recreate" onClick={() => navigate('/project/config')}>🔄 Recreate Design</button>
            </div>

            <div className="right-panel">
              <div className="image-container" style={previewImage ? { backgroundImage: `url(${previewImage})` } : undefined}>
                <button className="btn-save" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : '💾 Save Design'}</button>
                </div>
              {saveMessage && <span className="token-count">{saveMessage}</span>}
                <div className="status-bar">
                    <span className="token-count">Tokens remaining: 0</span>
                </div>
            </div>

        </div>

      </div>
    </div>
  )
}
