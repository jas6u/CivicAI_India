import React from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: 24, background: '#fee2e2', minHeight: '100vh', fontFamily: 'monospace' }}>
          <h2 style={{ color: '#991b1b', fontSize: 20 }}>❌ App Error</h2>
          <p style={{ color: '#7f1d1d', marginTop: 8 }}>{this.state.error.toString()}</p>
          <pre style={{ marginTop: 16, background: '#fca5a5', padding: 16, borderRadius: 8, overflow: 'auto', fontSize: 12 }}>
            {this.state.error.stack}
          </pre>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')).render(
  <ErrorBoundary><App /></ErrorBoundary>
)
