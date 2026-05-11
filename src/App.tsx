import { useEffect, lazy, Suspense } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Welcome from './pages/Welcome'
import Login from './pages/Login'
import Upgrade from './pages/Upgrade'
import Setting from './pages/Setting'
import AboutUs from './pages/AboutUs'
import Contact from './pages/Contact'
import PageLoader from './Components/PageLoader'
import { LanguageProvider } from './contexts/LanguageContext'
import ErrorBoundary from './Components/ErrorBoundary'
import AppRuntime from './Components/AppRuntime'

// Lazy-load heavy page components for code-splitting
const Profile = lazy(() => import('./pages/Profile'))
const ProjectStep1 = lazy(() => import('./pages/ProjectStep1'))
const ProjectStep2 = lazy(() => import('./pages/ProjectStep2'))
const ProjectStep3 = lazy(() => import('./pages/ProjectStep3'))
const Admin = lazy(() => import('./pages/Admin'))

function App() {
  // Restore saved theme globally on app load.
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme')
    if (savedTheme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark')
    } else {
      document.documentElement.removeAttribute('data-theme')
    }
  }, [])

  return (
    <ErrorBoundary>
      <LanguageProvider>
        <Router>
          <a href="#main-content" className="skip-link">Skip to main content</a>

          {/* Global page-transition progress bar */}
          <PageLoader />
          <AppRuntime />

          <main id="main-content" tabIndex={-1}>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/" element={<Welcome />} />
                <Route path="/login" element={<Login />} />
                <Route path="/upgrade" element={<Upgrade />} />
                <Route path="/about" element={<AboutUs />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/setting" element={<Setting />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/project/upload" element={<ProjectStep1 />} />
                <Route path="/project/config" element={<ProjectStep2 />} />
                <Route path="/project/result" element={<ProjectStep3 />} />
                <Route path="/admin" element={<Admin />} />
              </Routes>
            </Suspense>
          </main>
        </Router>
      </LanguageProvider>
    </ErrorBoundary>
  )
}

export default App
