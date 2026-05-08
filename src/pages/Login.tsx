import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Login.css';
import { supabase } from '../config/supabase';
import { createProfileForUser } from '../services/profileService';

export default function Login() {
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login')
  const [authError, setAuthError] = useState('')
  const navigate = useNavigate()

  const handleTabSwitch = (tab: 'login' | 'register') => {
    setAuthError('')
    setActiveTab(tab)
  }

  const handleAuth = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setAuthError('')

    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string || formData.get('username') as string;
    const password = formData.get('password') as string;
    const rePassword = formData.get('rePassword') as string;

    try {
      if (activeTab === 'register') {
        if (password !== rePassword) {
          alert("Passwords do not match!");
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

        // When email confirmation is enabled, signUp may return a user without an active session.
        // In that case RLS can reject profile insert from client-side until user logs in.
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

      // Navigate on success
      navigate('/')
    } catch (error: any) {
      if (activeTab === 'login') {
        setAuthError('Wrong Password Or Username')
      } else {
        setAuthError(error.message)
      }
    }
  }

  return (
    <div className="login-wrapper">
      <a href="/" onClick={(e) => { e.preventDefault(); navigate('/'); }} className="back-btn">← Back to Home</a>

      <div className="auth-card">
        <div className="logo">Decor AI.</div>

        <div className="auth-tabs">
          <button
            className={`tab-btn ${activeTab === 'login' ? 'active' : ''}`}
            onClick={() => handleTabSwitch('login')}
          >
            Login
          </button>
          <button
            className={`tab-btn ${activeTab === 'register' ? 'active' : ''}`}
            onClick={() => handleTabSwitch('register')}
          >
            Register
          </button>
        </div>

        {activeTab === 'login' && (
          <form id="login-form" className="auth-form active" onSubmit={handleAuth}>
            {authError && (
              <div className="auth-error">{authError}</div>
            )}
            <div className="input-group">
              <label htmlFor="login-username">Email</label>
              <input type="text" id="login-username" name="username" required placeholder="Enter your email" />
            </div>

            <div className="input-group">
              <label htmlFor="login-password">Password</label>
              <input type="password" id="login-password" name="password" required placeholder="Enter your password" />
            </div>

            <div className="remember-group">
              <input type="checkbox" id="remember-me" name="rememberMe" />
              <label htmlFor="remember-me">Remember me</label>
            </div>

            <button type="submit" className="submit-btn">Sign In</button>
          </form>
        )}

        {activeTab === 'register' && (
          <form id="register-form" className="auth-form active" onSubmit={handleAuth}>
            {authError && (
              <div className="auth-error">{authError}</div>
            )}
            <div className="input-group">
              <label htmlFor="reg-username">Username</label>
              <input type="text" id="reg-username" name="username" required placeholder="Choose a username" />
            </div>

            <div className="input-group">
              <label htmlFor="reg-email">Email</label>
              <input type="email" id="reg-email" name="email" required placeholder="name@example.com" />
            </div>

            <div className="input-group">
              <label htmlFor="reg-password">Password</label>
              <input type="password" id="reg-password" name="password" required placeholder="Create a password" />
            </div>

            <div className="input-group">
              <label htmlFor="reg-repassword">Re-enter Password</label>
              <input type="password" id="reg-repassword" name="rePassword" required placeholder="Confirm your password" />
            </div>

            <button type="submit" className="submit-btn">Create Account</button>
          </form>
        )}
      </div>
    </div>
  )
}
