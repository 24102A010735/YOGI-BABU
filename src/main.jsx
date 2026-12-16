import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { AuthProvider } from './context/AuthContext'
import { SavedProvider } from './context/SavedContext'
import { ProgressProvider } from './context/ProgressContext'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        {/* These providers need the logged-in user, so they sit inside AuthProvider */}
        <SavedProvider>
          <ProgressProvider>
            <App />
          </ProgressProvider>
        </SavedProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
)
