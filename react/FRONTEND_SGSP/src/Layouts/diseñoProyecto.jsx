import { NavLink, Outlet, useLocation, useNavigate, useParams } from 'react-router-dom'
import { usarApp } from '../Contexto/appContext'
import { usarEstilos, bloquePagina } from '../Utilidades/usarEstilos'
import { tienePermiso, RUTA_BASE } from '../Permisos/permisos'
import { obtenerProyectoPorId, puedeVerProyecto, cambiarEstadoProyecto } from '../Servicios/servicioProyectos'
import { obtenerClientePorId } from '../Servicios/servicioClientes'
import { obtenerCatalogo } from '../Servicios/servicioCatalogos'
import estiloPersonal from '../assets/css/proyecto-personal.css?inline'
import estiloMateriales from '../assets/css/proyecto-materiales.css?inline'
import estiloSeguimiento from '../assets/css/proyecto-seguimiento.css?inline'
import estiloDetalle from '../assets/css/proyecto-detalle.css?inline'
import estiloDetalleSupervisor from '../assets/css/proyecto-detalle-supervisor.css?inline'

const FONDOS = { personal: 'personal-bg', materiales: 'mat-bg', seguimiento: 'seg-bg' }

export default function DisenoProyecto() {
  const { id } = useParams()
  const ubicacion = useLocation()
  const navegar = useNavigate()
  const { sesion, usuarioActual, refrescar } = usarApp()

  const esSupervisor = sesion.rol === 'Supervisor'
  usarEstilos(
    bloquePagina('detalle-personal', estiloPersonal),
    bloquePagina('detalle-materiales', estiloMateriales),
    bloquePagina('detalle-seguimiento', estiloSeguimiento),
    bloquePagina(esSupervisor ? 'detalle-resumen-supervisor' : 'detalle-resumen', esSupervisor ? estiloDetalleSupervisor : estiloDetalle),
  )

  const rutaProyecto = `${RUTA_BASE[sesion.rol]}/proyectos/${id}`
  const proyecto = obtenerProyectoPorId(id)
  const tieneAcceso = puedeVerProyecto(sesion.rol, usuarioActual.id, id)

  if (!proyecto || !tieneAcceso) {
    return (
      <main className="main-content detail-bg">
        <header className="project-top-header">
          <div className="project-title-area"><div><h1>{proyecto ? 'No tienes acceso a este proyecto' : 'Proyecto no encontrado'}</h1><span className="project-id">{proyecto ? 'Solo puedes ver los proyectos que tienes asignados.' : 'El proyecto no existe o fue eliminado'}</span></div></div>
        </header>
        <button type="button" className="btn-back" onClick={() => navegar(`${RUTA_BASE[sesion.rol]}/proyectos`)}>Volver a proyectos</button>
      </main>
    )
  }

  const puedeGestionar = tienePermiso(sesion.rol, 'proyecto', 'editar')
  const cliente = obtenerClientePorId(proyecto.idCliente)
  const estadosProyecto = obtenerCatalogo('estadosProyecto')
  const pestana = ubicacion.pathname.replace(rutaProyecto, '').replace('/', '')
  const fondo = FONDOS[pestana] || 'detail-bg'

  const clasePestana = ({ isActive }) => `tab-btn${isActive ? ' active' : ''}`

  function cambiarEstado(evento) {
    cambiarEstadoProyecto(proyecto.id, evento.target.value)
    refrescar()
  }

  return (
    <main className={`main-content ${fondo}`}>
      <header className="project-top-header">
        <div className="project-title-area">
          <span className="menu-toggle-icon">≡</span>
          <div>
            <h1>{proyecto.nombre}</h1>
            <span className="project-id">ID: {proyecto.id}</span>
            <span className="project-id" style={{ marginLeft: 15 }}>Cliente: {cliente ? cliente.nombre : '-'}</span>
          </div>
        </div>
        <div className="project-status-area">
          <label htmlFor="estadoProyecto">Estado actual</label>
          <select id="estadoProyecto" className="status-select" disabled={!puedeGestionar} value={proyecto.idEstadoProyecto} onChange={cambiarEstado}>
            {estadosProyecto.map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}
          </select>
        </div>
      </header>

      <nav className="project-tabs">
        <NavLink end to={rutaProyecto} className={clasePestana}>Resumen General</NavLink>
        <NavLink to={`${rutaProyecto}/personal`} className={clasePestana}>Personal Asignado</NavLink>
        <NavLink to={`${rutaProyecto}/materiales`} className={clasePestana}>Materiales Utilizados</NavLink>
        <NavLink to={`${rutaProyecto}/seguimiento`} className={clasePestana}>Seguimiento y cronograma</NavLink>
      </nav>

      <Outlet context={{ proyecto, puedeGestionar, rutaProyecto, nombreEstado: proyecto.nombreEstado }} />
    </main>
  )
}
