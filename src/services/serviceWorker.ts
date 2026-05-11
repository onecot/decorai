export const registerServiceWorker = async () => {
  if (!('serviceWorker' in navigator)) return
  if (!import.meta.env.PROD) return

  try {
    await navigator.serviceWorker.register('/sw.js')
  } catch (error) {
    console.error('Service worker registration failed:', error)
  }
}
