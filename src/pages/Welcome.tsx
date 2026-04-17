import { useState, useEffect } from 'react'
import './Welcome.css'
import { useNavigate } from 'react-router-dom'
import { auth } from '../config/firebase'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import type { User } from 'firebase/auth'

export default function Welcome() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error: any) {
      alert(error.message);
    }
  };

  const displayName = user?.displayName || user?.email?.split('@')[0] || 'User';

  return (
    <div className="welcome-wrapper">
      <div className="container">
        <header>
          <div className="logo-section">
            <div className="cow-placeholder">D</div>
            Decorai
          </div>

          <nav>
            <a href="/upgrade" onClick={(e) => { e.preventDefault(); navigate('/upgrade'); }}>Pricing</a>
            <a href="/about" onClick={(e) => { e.preventDefault(); navigate('/about'); }}>About Us</a>
            <a href="/contact" onClick={(e) => { e.preventDefault(); navigate('/contact'); }}>Contact</a>
          </nav>

          <div className="right-menu">
            <span className="tokens">Tokens: 0</span>
            {user ? (
              <>
                <span className="user-greeting">Hello, {displayName}</span>
                <button className="btn-logout" onClick={handleLogout}>Logout</button>
              </>
            ) : (
              <a href="/login" onClick={(e) => { e.preventDefault(); navigate('/login'); }} className="btn-login">Login / Register</a>
            )}
          </div>
        </header>

        <main>
          <h1>Design with <span>DECORAI</span></h1>
          <p className="slogan">Reimagine your living space effortlessly. Let our AI bring your interior decor ideas to life in seconds.</p>
          
          <button className="btn-get-started" onClick={() => navigate(user ? '/profile' : '/login')}>Start Creating</button>
          
          <p className="availability">Available for Mobile & PC</p>
        </main>
      </div>
    </div>
  )
}
