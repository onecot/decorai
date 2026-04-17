import { useState, useEffect, useRef, useCallback } from 'react'
import './Welcome.css'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../config/supabase'
import type { User } from '@supabase/supabase-js'

export default function Welcome() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let mounted = true

    supabase.auth.getUser().then(({ data }) => {
      if (mounted) {
        setUser(data.user)
      }
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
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
    } catch (error: any) {
      alert(error.message);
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
