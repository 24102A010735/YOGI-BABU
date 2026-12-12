import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { AuthProvider } from './context/AuthContext'
import { SavedProvider } from './context/SavedContext'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        {/* SavedProvider needs the logged-in user, so it sits inside AuthProvider */}
        <SavedProvider>
          <App />
        </SavedProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
)
