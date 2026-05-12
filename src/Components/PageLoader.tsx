import { useEffect, useState } from 'react'
import './PageLoader.css'

export default function PageLoader() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(true), 200)
    return () => window.clearTimeout(timer)
  }, [])

  if (!visible) return null

  return (
    <div className="page-loader-fallback" role="status" aria-live="polite" aria-label="Loading page">
      <div className="page-loader-spinner" />
    </div>
  )
}
