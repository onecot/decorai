import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { initializeAnalytics, trackPageView } from '../services/analytics'
import { updatePageMeta } from '../services/seo'

interface RouteMeta {
  title: string
  description: string
}

const DEFAULT_META: RouteMeta = {
  title: 'Decorai - AI Interior Design',
  description: 'Transform your room with AI-powered interior redesign and curated furniture recommendations.',
}

const ROUTE_META: Record<string, RouteMeta> = {
  '/': {
    title: 'Decorai - AI Interior Design',
    description: 'Upload your room and get an AI redesign with curated furniture suggestions.',
  },
  '/login': {
    title: 'Login - Decorai',
    description: 'Sign in to Decorai to create and manage AI-powered room designs.',
  },
  '/profile': {
    title: 'My Designs - Decorai',
    description: 'View, organize, and manage your generated room design projects.',
  },
  '/upgrade': {
    title: 'Upgrade Plan - Decorai',
    description: 'Choose a Decorai plan to unlock more generation tokens and features.',
  },
  '/admin': {
    title: 'Admin Dashboard - Decorai',
    description: 'Manage users, payments, and products in the Decorai admin dashboard.',
  },
}

const getMetaForPath = (pathname: string): RouteMeta => {
  if (ROUTE_META[pathname]) return ROUTE_META[pathname]

  if (pathname.startsWith('/project/')) {
    return {
      title: 'Create Project - Decorai',
      description: 'Upload your image, choose a style, and generate your AI room makeover.',
    }
  }

  return DEFAULT_META
}

export default function AppRuntime() {
  const location = useLocation()

  useEffect(() => {
    initializeAnalytics()
  }, [])

  useEffect(() => {
    const path = `${location.pathname}${location.search}`
    const meta = getMetaForPath(location.pathname)

    updatePageMeta(meta.title, meta.description)
    trackPageView(path)
  }, [location.pathname, location.search])

  return null
}
