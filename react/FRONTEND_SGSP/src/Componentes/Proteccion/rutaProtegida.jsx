import { Navigate } from 'react-router-dom'
import { usarApp } from '../../Contexto/appContext'

export default function RutaProtegida({ rol, children }) {
  const { sesion } = usarApp()

  if (!sesion || sesion.rol !== rol) {
    return <Navigate to="/login" replace />
  }

  return children
}
