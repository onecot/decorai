import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Welcome from './pages/Welcome'
import Login from './pages/Login'
import Upgrade from './pages/Upgrade'
import Profile from './pages/Profile'
import ProjectStep1 from './pages/ProjectStep1'
import ProjectStep2 from './pages/ProjectStep2'
import ProjectStep3 from './pages/ProjectStep3'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Welcome />} />
        <Route path="/login" element={<Login />} />
        <Route path="/upgrade" element={<Upgrade />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/project/upload" element={<ProjectStep1 />} />
        <Route path="/project/config" element={<ProjectStep2 />} />
        <Route path="/project/result" element={<ProjectStep3 />} />
      </Routes>
    </Router>
  )
}

export default App
