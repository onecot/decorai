import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import './AboutUs.css'

export default function AboutUs() {
  const navigate = useNavigate()

  // Apply saved theme on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme')
    if (savedTheme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark')
    }
  }, [])

  return (
    <div className="about-wrapper">
      <a href="/" onClick={(e) => { e.preventDefault(); navigate('/'); }} className="back-btn"><span className="back-icon">←</span> Home</a>

      <div className="about-container">

        <header className="page-header">
          <h1>The Story Behind <i>Decor AI</i></h1>
          <p>We believe that everyone deserves a beautiful and inspiring living space. Decor AI was born to bridge the gap between imagination and reality, using cutting-edge artificial intelligence to transform your blank rooms into masterpieces within seconds.</p>
        </header>

        <div className="values-grid">
          <div className="value-card">
            <div className="value-icon">✦</div>
            <h3>Intelligent Design</h3>
            <p>Our AI model analyzes your room's architecture and your selected preferences to generate highly realistic, functional, and aesthetically pleasing interior layouts.</p>
          </div>

          <div className="value-card">
            <div className="value-icon">⚡</div>
            <h3>Effortless &amp; Fast</h3>
            <p>No more struggling with complex 3D software. Upload a photo, click a few buttons, and let our system do the heavy lifting in just a few moments.</p>
          </div>

          <div className="value-card">
            <div className="value-icon">💡</div>
            <h3>Limitless Creativity</h3>
            <p>Whether you love Minimalist, Scandinavian, or Vintage styles, our expansive database of themes empowers you to explore endless possibilities without limits.</p>
          </div>
        </div>

        <section className="team-section">
          <h2>Built by Innovators</h2>
          <p>Decor AI is proudly developed by a dedicated team of tech enthusiasts. We blend our passion for artificial intelligence, software engineering, and modern design to bring this project to life.</p>
        </section>

      </div>
    </div>
  )
}
