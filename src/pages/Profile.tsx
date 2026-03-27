import { useNavigate } from 'react-router-dom'
import './Profile.css'

export default function Profile() {
  const navigate = useNavigate()

  return (
    <div className="profile-wrapper">
      <div className="dashboard-container">
        <aside className="sidebar">
          <div className="user-profile">
            <img 
              src="https://i.pinimg.com/736x/21/df/b6/21dfb68d277b53de2b4db1b3ce8b4dc5.jpg" 
              alt="User Avatar" 
              className="avatar" 
            />
            <h2 className="username">User67</h2>
            <span className="user-email">email@gmail.com</span>
          </div>

          <nav className="nav-menu">
            <a href="#" className="nav-item active" onClick={(e) => e.preventDefault()}>HOME</a>
            <a href="#" className="nav-item" onClick={(e) => e.preventDefault()}>SETTING</a>
          </nav>

          <a 
            href="#" 
            className="nav-item logout" 
            style={{ marginTop: 'auto' }}
            onClick={(e) => { e.preventDefault(); navigate('/'); }}
          >
            LOG OUT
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
