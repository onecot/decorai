import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import './PageLoader.css'

export default function PageLoader() {
  const location = useLocation()
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    // Start the animation on every route change
    setLoading(true)
    setProgress(0)

    // Quickly jump to 80% to give the feel of loading
    const t1 = setTimeout(() => setProgress(80), 50)
    // Then finish to 100%
    const t2 = setTimeout(() => setProgress(100), 350)
    // Hide after bar completes
    const t3 = setTimeout(() => {
      setLoading(false)
      setProgress(0)
    }, 650)

    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
      clearTimeout(t3)
    }
  }, [location.pathname])

  if (!loading) return null

  return (
    <div className="page-loader-bar" style={{ width: `${progress}%` }} />
  )
}
