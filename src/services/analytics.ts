declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
    plausible?: (eventName: string, options?: { props?: Record<string, unknown> }) => void
  }
}

const GA_MEASUREMENT_ID = import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined
const PLAUSIBLE_DOMAIN = import.meta.env.VITE_PLAUSIBLE_DOMAIN as string | undefined

let initialized = false

const ensureScript = (src: string, id: string) => {
  if (document.getElementById(id)) return

  const script = document.createElement('script')
  script.id = id
  script.async = true
  script.src = src
  document.head.appendChild(script)
}

export const initializeAnalytics = () => {
  if (initialized) return
  initialized = true

  if (GA_MEASUREMENT_ID) {
    ensureScript(`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`, 'ga4-script')

    window.dataLayer = window.dataLayer || []
    window.gtag = window.gtag || function gtag(...args: unknown[]) {
      window.dataLayer?.push(args)
    }

    window.gtag('js', new Date())
    window.gtag('config', GA_MEASUREMENT_ID, { send_page_view: false })
  }

  if (PLAUSIBLE_DOMAIN) {
    ensureScript('https://plausible.io/js/script.js', 'plausible-script')
    const script = document.getElementById('plausible-script')
    if (script && !script.getAttribute('data-domain')) {
      script.setAttribute('data-domain', PLAUSIBLE_DOMAIN)
    }
  }
}

export const trackPageView = (path: string) => {
  if (GA_MEASUREMENT_ID && window.gtag) {
    window.gtag('event', 'page_view', {
      page_location: window.location.href,
      page_path: path,
      page_title: document.title,
    })
  }

  if (window.plausible) {
    window.plausible('pageview')
  }
}

export const trackEvent = (eventName: string, props?: Record<string, unknown>) => {
  if (GA_MEASUREMENT_ID && window.gtag) {
    window.gtag('event', eventName, props || {})
  }

  if (window.plausible) {
    window.plausible(eventName, props ? { props } : undefined)
  }
}
