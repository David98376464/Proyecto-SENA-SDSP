import { usarApp } from '../../Contexto/appContext'
import { obtenerIniciales } from '../../Utilidades/utilidades'

export default function Encabezado({ titulo, subtitulo, children, antesDelTitulo = null }) {
  const { sesion, usuarioActual } = usarApp()

  let nombre = sesion.rol
  let nombreRol = sesion.rol
  if (usuarioActual) {
    nombre = usuarioActual.nombre
    if (usuarioActual.nombreRol !== '-') {
      nombreRol = usuarioActual.nombreRol
    }
  }
  const iniciales = obtenerIniciales(nombre)

  if (sesion.rol === 'Administrador') {
    return (
      <header className="dashboard-header">
        <div>
          <h1>{titulo}</h1>
          <p>{subtitulo}</p>
        </div>
        <div className="header-actions">
          {children}
          <button className="notification-button" type="button">🔔</button>
          <div className="header-user">
            <div className="header-avatar">{iniciales}</div>
            <div>
              <strong>{nombre}</strong>
              <span>{nombreRol}</span>
            </div>
          </div>
        </div>
      </header>
    )
  }

  if (sesion.rol === 'Supervisor') {
    return (
      <header className="topbar">
        <div className="page-title">
          <h1>{titulo}</h1>
          <p>{subtitulo}</p>
        </div>
        <div className="topbar-right">
          {children}
          <button className="notification-button" title="Notificaciones">🔔</button>
          <div className="user-profile">
            <div className="user-avatar">{iniciales}</div>
            <div className="user-data">
              <strong>{nombre}</strong>
              <span>{nombreRol}</span>
            </div>
          </div>
        </div>
      </header>
    )
  }

  return (
    <header className="top-header">
      <div>
        {antesDelTitulo}
        <h1>{titulo}</h1>
        <p>{subtitulo}</p>
      </div>
      <div className="user-info">
        {children}
        <div className="notification">
          <span>🔔</span>
          <span className="notification-dot"></span>
        </div>
        <div className="user-profile">
          <div className="user-avatar">{iniciales}</div>
          <div className="user-data">
            <strong>{nombre}</strong>
            <span>{nombreRol}</span>
          </div>
        </div>
      </div>
    </header>
  )
}
