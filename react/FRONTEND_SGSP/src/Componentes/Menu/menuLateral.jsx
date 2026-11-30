import { NavLink, Link } from 'react-router-dom'
import logo from '../../assets/img/logo.pnj.jpeg'
import { MENUS, RUTA_BASE } from '../../Permisos/permisos'
import { usarApp } from '../../Contexto/appContext'

function MenuAdministrador({ abierto, alCerrar }) {
  const { cerrarSesion } = usarApp()
  const base = RUTA_BASE.Administrador

  return (
    <aside className={`sidebar${abierto ? ' sgsp-open' : ''}`}>
      <div className="sidebar-logo">
        <img src={logo} alt="Logo SGSP" className="sgsp-logo" />
      </div>

      <nav className="sidebar-menu">
        {MENUS.Administrador.map((seccion) => (
          <div key={seccion.titulo}>
            <p className="menu-title">{seccion.titulo}</p>
            {seccion.opciones.map((opcion) => (
              <NavLink
                key={opcion.ruta}
                to={`${base}/${opcion.ruta}`}
                onClick={alCerrar}
                className={({ isActive }) => `menu-item${isActive ? ' active' : ''}`}
              >
                <span className="menu-icon">{opcion.icono}</span>
                <span>{opcion.texto}</span>
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <Link to="/login" className="logout-button" onClick={cerrarSesion}>
          <span>🚪</span>
          Cerrar sesión
        </Link>
      </div>
    </aside>
  )
}

function MenuSupervisor({ abierto, alCerrar }) {
  const { cerrarSesion } = usarApp()
  const base = RUTA_BASE.Supervisor

  return (
    <aside className={`sidebar${abierto ? ' sgsp-open' : ''}`}>
      <div className="sidebar-logo">
        <img src={logo} alt="Logo SGSP" />
      </div>

      <nav className="sidebar-menu">
        {MENUS.Supervisor.map((seccion) => (
          <div className="menu-section" key={seccion.titulo}>
            <p className="menu-title">{seccion.titulo}</p>
            {seccion.opciones.map((opcion) => (
              <NavLink
                key={opcion.ruta}
                to={`${base}/${opcion.ruta}`}
                onClick={alCerrar}
                className={({ isActive }) => `menu-item${isActive ? ' active' : ''}`}
              >
                <span className="menu-icon">{opcion.icono}</span>
                <span>{opcion.texto}</span>
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <Link to="/login" className="menu-item logout" onClick={cerrarSesion}>
          <span className="menu-icon">🚪</span>
          <span>Cerrar sesión</span>
        </Link>
      </div>
    </aside>
  )
}

function MenuEmpleado({ abierto, alCerrar }) {
  const { cerrarSesion } = usarApp()
  const base = RUTA_BASE.Empleado

  const dibujarOpcion = (opcion) => (
    <NavLink
      key={opcion.ruta}
      to={`${base}/${opcion.ruta}`}
      onClick={alCerrar}
      className={({ isActive }) => `menu-item${isActive ? ' active' : ''}`}
    >
      <span className="menu-icon">{opcion.icono}</span>
      <span>{opcion.texto}</span>
    </NavLink>
  )

  return (
    <aside className={`sidebar${abierto ? ' sgsp-open' : ''}`}>
      <div className="sidebar-header">
        <div className="logo-container">
          <img src={logo} alt="Logo SGSP" />
        </div>
      </div>

      <nav className="sidebar-menu">{MENUS.Empleado.principal.map(dibujarOpcion)}</nav>

      <div className="sidebar-bottom">
        {MENUS.Empleado.inferior.map(dibujarOpcion)}
        <Link to="/login" className="menu-item logout" onClick={cerrarSesion}>
          <span className="menu-icon">🚪</span>
          <span>Cerrar sesión</span>
        </Link>
      </div>
    </aside>
  )
}

export default function MenuLateral({ rol, abierto, alCerrar }) {
  if (rol === 'Administrador') return <MenuAdministrador abierto={abierto} alCerrar={alCerrar} />
  if (rol === 'Supervisor') return <MenuSupervisor abierto={abierto} alCerrar={alCerrar} />
  return <MenuEmpleado abierto={abierto} alCerrar={alCerrar} />
}
