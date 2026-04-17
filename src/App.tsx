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
import { db } from './config/firebase'
import { getDocs, collection } from 'firebase/firestore'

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

  // Keep database integration side-effect from merge branch.
  useEffect(() => {
    const getDesignList = async () => {
      try {
        const data = await getDocs(collection(db, 'designs'))
        console.log(data)
      } catch (err) {
        console.log(err)
      }
    }

    getDesignList()
  }, [])

  return (
    <Router>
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
      </Routes>
    </Router>
  )
}

export default App
