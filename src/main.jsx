import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import StoreProvider from './store/StoreProvider'
import { ToastProvider } from './components/Toast'
import App from './App.jsx'
import './index.css'

// Pages serves the static route directories with a trailing slash.
if (location.pathname.startsWith(import.meta.env.BASE_URL + 'app/') && location.pathname.endsWith('/')) {
  history.replaceState(history.state, '', location.pathname.slice(0, -1) + location.search + location.hash)
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <MotionConfig reducedMotion="user">
        <StoreProvider>
          <ToastProvider>
            <App />
          </ToastProvider>
        </StoreProvider>
      </MotionConfig>
    </BrowserRouter>
  </StrictMode>,
)
