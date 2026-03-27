import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Login.css';
import { auth } from "../config/firebase";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';

export default function Login() {
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login')
  const navigate = useNavigate()

  const handleAuth = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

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
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }

      // Navigate on success
      navigate('/')
    } catch (error: any) {
      alert(error.message);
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
            onClick={() => setActiveTab('login')}
          >
            Login
          </button>
          <button
            className={`tab-btn ${activeTab === 'register' ? 'active' : ''}`}
            onClick={() => setActiveTab('register')}
          >
            Register
          </button>
        </div>

        {activeTab === 'login' && (
          <form id="login-form" className="auth-form active" onSubmit={handleAuth}>
            <div className="input-group">
              <label htmlFor="login-username">Username</label>
              <input type="text" id="login-username" name="username" required placeholder="Enter your username" />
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
