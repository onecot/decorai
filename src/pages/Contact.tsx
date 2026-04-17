import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import './Contact.css'

export default function Contact() {
  const navigate = useNavigate()

  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [submitted, setSubmitted] = useState(false)

  // Apply saved theme on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme')
    if (savedTheme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark')
    } else {
      document.documentElement.removeAttribute('data-theme')
    }
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Placeholder — replace with actual API call
    setSubmitted(true)
    setTimeout(() => setSubmitted(false), 3000)
    setFirstName('')
    setLastName('')
    setEmail('')
    setSubject('')
    setMessage('')
  }

  return (
    <div className="contact-wrapper">
      <a
        href="/"
        className="back-btn"
        onClick={(e) => { e.preventDefault(); navigate('/'); }}
      >
        <span className="back-icon">←</span> Home
      </a>

      <div className="contact-container">

        {/* Left Column — Contact Info */}
        <div className="contact-info">
          <div className="info-header">
            <h1>Contact Us</h1>
            <p>Have a question or feedback? We'd love to hear from you. Reach out to the Decor AI team.</p>
          </div>

          <ul className="info-details">
            <li>
              <div className="icon-box">📞</div>
              <span>+84 (0) 999 999 999</span>
            </li>
            <li>
              <div className="icon-box">✉️</div>
              <span>contact@decorai.com</span>
            </li>
            <li>
              <div className="icon-box">📍</div>
              <span>Ho Chi Minh City, Vietnam</span>
            </li>
          </ul>

          <div className="social-links">
            <a href="#">Facebook</a>
            <a href="#">Instagram</a>
            <a href="#">LinkedIn</a>
          </div>
        </div>

        {/* Right Column — Contact Form */}
        <div className="contact-form-wrapper">
          {submitted && (
            <div style={{
              padding: '12px 20px',
              marginBottom: '1.5rem',
              borderRadius: '8px',
              backgroundColor: 'var(--primary)',
              color: '#fff',
              fontWeight: 500,
              textAlign: 'center',
            }}>
              ✓ Message sent successfully!
            </div>
          )}

          <form className="form-grid" onSubmit={handleSubmit}>
            <div className="input-group">
              <label htmlFor="contact-first-name">First Name</label>
              <input
                id="contact-first-name"
                type="text"
                placeholder="Your name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
              />
            </div>
            <div className="input-group">
              <label htmlFor="contact-last-name">Last Name</label>
              <input
                id="contact-last-name"
                type="text"
                placeholder="Your last name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
              />
            </div>
            <div className="input-group full-width">
              <label htmlFor="contact-email">Email Address</label>
              <input
                id="contact-email"
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="input-group full-width">
              <label htmlFor="contact-subject">Subject</label>
              <input
                id="contact-subject"
                type="text"
                placeholder="How can we help?"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                required
              />
            </div>
            <div className="input-group full-width">
              <label htmlFor="contact-message">Message</label>
              <textarea
                id="contact-message"
                placeholder="Write your message here..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn-submit">Send Message</button>
          </form>
        </div>

      </div>
    </div>
  )
}
