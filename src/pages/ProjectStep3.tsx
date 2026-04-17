import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './ProjectStep3.css'

export default function ProjectStep3() {
  const navigate = useNavigate()
  const [copied, setCopied] = useState(false)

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
            <input type="text" className="project-name-input" defaultValue="The Backrooms Project" />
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
                <div className="image-container">
                    <button className="btn-save" onClick={() => navigate('/profile')}>💾 Save Design</button>
                </div>
                <div className="status-bar">
                    <span className="token-count">Tokens remaining: 0</span>
                </div>
            </div>

        </div>

      </div>
    </div>
  )
}
