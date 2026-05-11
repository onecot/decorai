import { Component, type ErrorInfo, type ReactNode } from 'react'

interface ErrorBoundaryProps {
  children: ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
}

export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Unhandled UI error:', error, errorInfo)
  }

  private handleReload = () => {
    window.location.reload()
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="global-error-fallback" role="alert" aria-live="assertive">
          <div className="global-error-card">
            <h1>Something went wrong</h1>
            <p>Decorai hit an unexpected error. Please reload and try again.</p>
            <button type="button" onClick={this.handleReload}>Reload app</button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}