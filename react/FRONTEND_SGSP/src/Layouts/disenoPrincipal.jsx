import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import MenuLateral from '../Componentes/Menu/menuLateral'
import { usarEstilos } from '../Utilidades/usarEstilos'
import { BASE, FAMILIA_ADMIN, FAMILIA_SUPERVISOR, FAMILIA_EMPLEADO, FORMULARIOS, RESPONSIVE } from '../Utilidades/estilos'

const FAMILIAS = { Administrador: FAMILIA_ADMIN, Supervisor: FAMILIA_SUPERVISOR, Empleado: FAMILIA_EMPLEADO }

export default function DisenoPrincipal({ rol }) {
  const ubicacion = useLocation()
  const [menuAbierto, setMenuAbierto] = useState(false)

  usarEstilos(BASE, FAMILIAS[rol], FORMULARIOS, RESPONSIVE)

  useEffect(() => {
    setMenuAbierto(false)
  }, [ubicacion.pathname])

  const contenido = (
    <>
      <MenuLateral rol={rol} abierto={menuAbierto} alCerrar={() => setMenuAbierto(false)} />
      <Outlet />
      <button type="button" className="sgsp-menu-toggle" aria-label="Abrir menú" onClick={() => setMenuAbierto(!menuAbierto)}>
        ☰
      </button>
      <div className={`sgsp-overlay${menuAbierto ? ' show' : ''}`} onClick={() => setMenuAbierto(false)} />
    </>
  )

  if (rol === 'Administrador') return <div className="dashboard-container">{contenido}</div>
  if (rol === 'Empleado') return <div className="app-container">{contenido}</div>
  return contenido
}
