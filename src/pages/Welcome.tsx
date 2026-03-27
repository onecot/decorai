import './Welcome.css'
import { useNavigate } from 'react-router-dom'

export default function Welcome() {
  const navigate = useNavigate();

  return (
    <div className="welcome-wrapper">
      <div className="container">
        <header>
          <div className="logo-section">
            <div className="cow-placeholder">IMG</div>
            Decorai
          </div>

          <nav>
            <a href="/upgrade" onClick={(e) => { e.preventDefault(); navigate('/upgrade'); }}>Pricing</a>
            <a href="#about">About Us</a>
            <a href="#contact">Contact</a>
          </nav>

          <div className="right-menu">
            <span className="tokens">Tokens: 0</span>
            <a href="/login" onClick={(e) => { e.preventDefault(); navigate('/login'); }} className="btn-login">Login / Register</a>
          </div>
        </header>

        <main>
          <h1>Design with <span>DECORAI</span></h1>
          <p className="slogan">Reimagine your living space effortlessly. Let our AI bring your interior decor ideas to life in seconds.</p>
          
          <button className="btn-get-started" onClick={() => navigate('/profile')}>Start Creating</button>
          
          <p className="availability">Available for Mobile & PC</p>
        </main>
      </div>
    </div>
  )
}
