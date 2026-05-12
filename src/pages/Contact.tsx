import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import './Contact.css'
import { useLanguage } from '../contexts/LanguageContext'
import { translations } from '../i18n/translations'
import { validateEmail } from '../utils/emailValidator'

export default function Contact() {
  const navigate = useNavigate()
  const { lang } = useLanguage()
  const t = translations[lang].contact

  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [emailError, setEmailError] = useState<string | null>(null)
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

  const handleEmailChange = (value: string) => {
    setEmail(value)
    if (value.trim()) {
      const validation = validateEmail(value)
      if (!validation.isValid && validation.error) {
        const errorKey = validation.error as keyof typeof t
        setEmailError(t[errorKey] || 'Invalid email format')
      } else {
        setEmailError(null)
      }
    } else {
      setEmailError(null)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validate email before submission
    const emailValidation = validateEmail(email)
    if (!emailValidation.isValid) {
      const errorKey = emailValidation.error as keyof typeof t
      setEmailError(t[errorKey] || 'Invalid email format')
      return
    }
    
    setSubmitted(true)
    setTimeout(() => {
      setSubmitted(false)
    }, 3000)
    setFirstName('')
    setLastName('')
    setEmail('')
    setEmailError(null)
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
        <span className="back-icon">←</span> {t.backHome.replace('← ', '')}
      </a>

      <div className="contact-container">

        {/* Left Column — Contact Info */}
        <div className="contact-info">
          <div className="info-header">
            <h1>{t.title}</h1>
            <p>{t.intro}</p>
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
            <div className="form-success-msg">
              {t.successMsg}
            </div>
          )}

          <form className="form-grid" onSubmit={handleSubmit}>
            <div className="input-group">
              <label htmlFor="contact-first-name">{t.firstNameLabel}</label>
              <input
                id="contact-first-name"
                type="text"
                placeholder={t.firstNamePlaceholder}
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
              />
            </div>
            <div className="input-group">
              <label htmlFor="contact-last-name">{t.lastNameLabel}</label>
              <input
                id="contact-last-name"
                type="text"
                placeholder={t.lastNamePlaceholder}
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
              />
            </div>
            <div className="input-group full-width">
              <label htmlFor="contact-email">{t.emailLabel}</label>
              <input
                id="contact-email"
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => handleEmailChange(e.target.value)}
                required
                className={emailError ? 'input-error' : ''}
              />
              {emailError && <span className="input-error-msg">{emailError}</span>}
            </div>
            <div className="input-group full-width">
              <label htmlFor="contact-subject">{t.subjectLabel}</label>
              <input
                id="contact-subject"
                type="text"
                placeholder={t.subjectPlaceholder}
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                required
              />
            </div>
            <div className="input-group full-width">
              <label htmlFor="contact-message">{t.messageLabel}</label>
              <textarea
                id="contact-message"
                placeholder={t.messagePlaceholder}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn-submit">{t.sendMessage}</button>
          </form>
        </div>

      </div>
    </div>
  )
}
