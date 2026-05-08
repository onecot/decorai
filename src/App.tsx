import { useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Welcome from './pages/Welcome'
import Login from './pages/Login'
import Upgrade from './pages/Upgrade'
import Profile from './pages/Profile'
import Setting from './pages/Setting'
import AboutUs from './pages/AboutUs'
import ProjectStep1 from './pages/ProjectStep1'
import ProjectStep2 from './pages/ProjectStep2'
import ProjectStep3 from './pages/ProjectStep3'
import Contact from './pages/Contact'
import Admin from './pages/Admin'
import PageLoader from './Components/PageLoader'
import { LanguageProvider } from './contexts/LanguageContext'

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
    <LanguageProvider>
      <Router>
        {/* Global page-transition progress bar */}
        <PageLoader />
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
      </Router>
    </LanguageProvider>
  )
}

export default App
