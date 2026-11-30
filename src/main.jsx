import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'

// Los mismos CSS de la Entrega 2, en el mismo orden
import './styles/variables.css'
import './styles/base.css'
import './styles/layout.css'
import './styles/componentes.css'

import App from './App.jsx'

// BrowserRouter envuelve toda la app para poder usar las rutas
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)