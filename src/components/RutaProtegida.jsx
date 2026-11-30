import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

// Si no ha iniciado sesion lo mando a login, si tiene otro rol lo mando al inicio
export default function RutaProtegida({ rol, children }) {
    const { perfil, cargando } = useAuth()
    if (cargando) return <p role="status">Cargando…</p>
    if (!perfil) return <Navigate to="/login" replace />
    if (perfil.rol !== rol) return <Navigate to="/" replace />
    return children
}