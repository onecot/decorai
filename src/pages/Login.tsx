import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Login.css';
import { supabase } from '../config/supabase';
import { createProfileForUser } from '../services/profileService';
import { getErrorMessage } from '../utils/errorMessage'
import { useLanguage } from '../contexts/useLanguage'
import { translations } from '../i18n/translations'
import { validateEmail } from '../utils/emailValidator'

export default function Login() {
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login')
  const [authError, setAuthError] = useState('')
  const [emailError, setEmailError] = useState('')
  const navigate = useNavigate()
  const { lang } = useLanguage()
  const t = translations[lang].login

  const handleTabSwitch = (tab: 'login' | 'register') => {
    setAuthError('')
    setEmailError('')
    setActiveTab(tab)
  }

  const handleAuth = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setAuthError('')
    setEmailError('')

    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string || formData.get('username') as string;
    const password = formData.get('password') as string;
    const rePassword = formData.get('rePassword') as string;

    try {
      if (activeTab === 'register') {
        // Validate email format
        const emailValidation = validateEmail(email)
        if (!emailValidation.isValid) {
          const errorKey = emailValidation.error as keyof typeof t
          setEmailError(t[errorKey] || 'Invalid email format')
          return
        }

        if (password !== rePassword) {
          alert(t.wrongCredentials);
          return;
        }

        const username = (formData.get('username') as string || '').trim();
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              display_name: username || email.split('@')[0],
            },
          },
        });

        if (error) throw error;

        if (data.session?.user) {
          await createProfileForUser(data.session.user, username || email.split('@')[0]);
          navigate('/');
          return;
        }

        alert('Account created. Please verify your email, then login.');
        navigate('/login');
        return;
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }

      navigate('/')
    } catch (error) {
      if (activeTab === 'login') {
        setAuthError(t.wrongCredentials)
      } else {
        setAuthError(getErrorMessage(error, 'Could not create your account. Please try again.'))
      }
    }
  }

  return (
    <div className="login-wrapper">
      <a href="/" onClick={(e) => { e.preventDefault(); navigate('/'); }} className="back-btn">{t.backToHome}</a>

      <div className="auth-card">
        <div className="logo">Decor AI.</div>

        <div className="auth-tabs">
          <button
            className={`tab-btn ${activeTab === 'login' ? 'active' : ''}`}
            onClick={() => handleTabSwitch('login')}
          >
            {t.loginTab}
          </button>
          <button
            className={`tab-btn ${activeTab === 'register' ? 'active' : ''}`}
            onClick={() => handleTabSwitch('register')}
          >
            {t.registerTab}
          </button>
        </div>

        {activeTab === 'login' && (
          <form id="login-form" className="auth-form active" onSubmit={handleAuth}>
            {authError && (
              <div className="auth-error">{authError}</div>
            )}
            <div className="input-group">
              <label htmlFor="login-username">{t.emailLabel}</label>
              <input type="text" id="login-username" name="username" required placeholder={t.emailPlaceholder} />
            </div>

            <div className="input-group">
              <label htmlFor="login-password">{t.passwordLabel}</label>
              <input type="password" id="login-password" name="password" required placeholder={t.passwordPlaceholder} />
            </div>

            <div className="remember-group">
              <input type="checkbox" id="remember-me" name="rememberMe" />
              <label htmlFor="remember-me">{t.rememberMe}</label>
            </div>

            <button type="submit" className="submit-btn">{t.signIn}</button>
          </form>
        )}

        {activeTab === 'register' && (
          <form id="register-form" className="auth-form active" onSubmit={handleAuth}>
            {authError && (
              <div className="auth-error">{authError}</div>
            )}
            <div className="input-group">
              <label htmlFor="reg-username">{t.usernameLabel}</label>
              <input type="text" id="reg-username" name="username" required placeholder={t.usernamePlaceholder} />
            </div>

            <div className="input-group">
              <label htmlFor="reg-email">{t.emailLabel}</label>
              <input 
                type="email" 
                id="reg-email" 
                name="email" 
                required 
                placeholder="name@example.com"
                className={emailError ? 'input-error' : ''}
              />
              {emailError && <span className="input-error-msg">{emailError}</span>}
            </div>

            <div className="input-group">
              <label htmlFor="reg-password">{t.regPasswordLabel}</label>
              <input type="password" id="reg-password" name="password" required placeholder={t.regPasswordPlaceholder} />
            </div>

            <div className="input-group">
              <label htmlFor="reg-repassword">{t.rePasswordLabel}</label>
              <input type="password" id="reg-repassword" name="rePassword" required placeholder={t.rePasswordPlaceholder} />
            </div>

            <button type="submit" className="submit-btn">{t.createAccount}</button>
          </form>
        )}
      </div>
    </div>
  )
}
