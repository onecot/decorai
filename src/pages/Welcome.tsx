import { useState, useEffect, useRef, useCallback } from 'react'
import './Welcome.css'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../config/supabase'
import type { User } from '@supabase/supabase-js'
import { useLanguage } from '../contexts/LanguageContext'
import { translations } from '../i18n/translations'
import heroImage from '../assets/themes/korean_cozy.png'

export default function Welcome() {
  const navigate = useNavigate();
  const { lang } = useLanguage()
  const t = translations[lang].welcome
  const [user, setUser] = useState<User | null>(null);
  const [tokensRemaining, setTokensRemaining] = useState<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const fetchTokens = async (userId: string) => {
    const { data } = await supabase
      .from('profiles')
      .select('tokens_remaining')
      .eq('id', userId)
      .single()
    if (data) setTokensRemaining(data.tokens_remaining)
  }

  useEffect(() => {
    let mounted = true

    supabase.auth.getUser().then(({ data }) => {
      if (mounted && data.user) {
        setUser(data.user)
        fetchTokens(data.user.id)
      }
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user ?? null
      setUser(u)
      if (u) fetchTokens(u.id)
      else setTokensRemaining(null)
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, []);

  // Particle animation
  const animationRef = useRef<number>(0);

  const initParticles = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    interface Particle {
      x: number; y: number;
      vx: number; vy: number;
      radius: number; opacity: number;
    }

    const count = 90;
    const particles: Particle[] = [];

    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.4 - 0.15,
        radius: Math.random() * 3 + 2,
        opacity: Math.random() * 0.4 + 0.3,
      });
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Detect dark mode for particle color
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      const baseColor = isDark ? '180, 200, 220' : '82, 97, 107';

      // Draw connections
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 150) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(${baseColor}, ${0.2 * (1 - dist / 150)})`;
            ctx.lineWidth = 1;
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }

      // Draw & update particles
      for (const p of particles) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${baseColor}, ${p.opacity})`;
        ctx.fill();

        p.x += p.vx;
        p.y += p.vy;

        // Wrap around edges
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationRef.current);
    };
  }, []);

  useEffect(() => {
    const cleanup = initParticles();
    return cleanup;
  }, [initParticles]);

  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Unable to log out.');
    }
  };

  const displayName = user?.user_metadata?.display_name || user?.email?.split('@')[0] || 'User';

  return (
    <div className="welcome-wrapper">
      <canvas ref={canvasRef} className="particles-canvas" />

      <div className="container">
        <header>
          <div className="logo-section">
            <div className="cow-placeholder">D</div>
            Decorai
          </div>

          <nav aria-label="Primary navigation">
            <a href="/upgrade" onClick={(e) => { e.preventDefault(); navigate('/upgrade'); }}>{t.pricing}</a>
            <a href="/about" onClick={(e) => { e.preventDefault(); navigate('/about'); }}>{t.aboutUs}</a>
            <a href="/contact" onClick={(e) => { e.preventDefault(); navigate('/contact'); }}>{t.contact}</a>
          </nav>

          <div className="right-menu">
            {user && tokensRemaining !== null && (
              <span className="tokens" title="Your remaining generation tokens">
                {tokensRemaining === 999 ? '∞' : tokensRemaining} Token{tokensRemaining !== 1 && tokensRemaining !== 999 ? 's' : ''}
              </span>
            )}
            {user ? (
              <>
                <span className="user-greeting">{t.hello}, {displayName}</span>
                <button className="btn-logout" onClick={handleLogout}>{t.logout}</button>
              </>
            ) : (
              <a href="/login" onClick={(e) => { e.preventDefault(); navigate('/login'); }} className="btn-login">{t.loginRegister}</a>
            )}
          </div>
        </header>

        <main>
          <section className="hero-copy" aria-labelledby="welcome-title">
            <span className="studio-kicker">AI Interior Studio</span>
            <h1 id="welcome-title">{t.headline} <span>DECORAI</span></h1>
            <p className="slogan">{t.slogan}</p>

            <div className="hero-actions">
              <button className="btn-get-started" onClick={() => navigate(user ? '/profile' : '/login')}>{t.startCreating}</button>
              <p className="availability">{t.availability}</p>
            </div>
          </section>

          <section className="hero-visual" aria-label="DecorAI room redesign preview">
            <div className="hero-room-frame">
              <img src={heroImage} alt="Warm interior room preview styled by DecorAI" loading="eager" decoding="async" />
            </div>
            <div className="sample-strip" aria-hidden="true">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </section>
        </main>
      </div>
    </div>
  )
}
