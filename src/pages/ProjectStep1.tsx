import { useNavigate } from 'react-router-dom'
import './ProjectStep1.css'

export default function ProjectStep1() {
  const navigate = useNavigate()

  const handleUploadClick = () => {
    alert("This will open the file selection dialog!")
  }

  return (
    <div className="step1-wrapper">
      <div className="workspace-card">
        <div className="left-panel">
          <div className="project-header">
            <div className="pen-icon">✏️</div>
            <input 
              type="text" 
              className="project-name-input" 
              defaultValue="PROJECT NAME" 
              placeholder="Enter project name..." 
            />
          </div>

          <div className="step-indicator">
            <div className="step-number">1</div>
            <div className="step-title">UPLOAD</div>
          </div>

          <div className="upload-box small-upload" onClick={handleUploadClick}>
            <div className="plus-icon">+</div>
          </div>

          <div className="action-buttons">
            <button className="btn btn-change">CHANGE</button>
            <button className="btn btn-confirm" onClick={() => navigate('/project/config')}>CONFIRM</button>
          </div>
        </div>

        <div className="right-panel">
          <div className="upload-box large-preview" onClick={handleUploadClick}>
            <div className="plus-icon">+</div>
            <p>Click to upload or drag and drop your image here</p>
          </div>
        </div>
      </div>
    </div>
  )
}
