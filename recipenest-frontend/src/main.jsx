import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'

// Import the global CSS stylesheet — contains CSS variables, reset,
// shared utility classes, navigation styles and responsive breakpoints.
// This demonstrates CSS as a distinct technology alongside React.
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
