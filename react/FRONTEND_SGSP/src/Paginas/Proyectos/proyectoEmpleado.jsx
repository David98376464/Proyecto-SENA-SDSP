import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { usarApp } from '../../Contexto/appContext'
import { usarEstilos, bloquePagina } from '../../Utilidades/usarEstilos'
import Encabezado from '../../Componentes/ui/encabezado'
import { formatearFecha, obtenerIniciales, contieneTexto } from '../../Utilidades/utilidades'
import { obtenerProyectosVisibles, contarProyectosPorEstado } from '../../Servicios/servicioProyectos'
import { obtenerTareasDeResponsableEnProyecto } from '../../Servicios/servicioTareas'
import { obtenerCatalogo } from '../../Servicios/servicioCatalogos'
import estilos from '../../assets/css/proyectos-empleado.css?inline'

const CLASE_ESTADO = { 'En progreso': 'status-progress', Completado: 'status-completed', Pendiente: 'status-pending' }

export default function ProyectoEmpleado() {
  usarEstilos(bloquePagina('proyectos-empleado', estilos))
  const navegar = useNavigate()
  const { usuarioActual } = usarApp()
  const [busqueda, setBusqueda] = useState('')
  const [filtro, setFiltro] = useState('todos')

  const estadosProyecto = obtenerCatalogo('estadosProyecto')
  const mios = obtenerProyectosVisibles('Empleado', usuarioActual.id)

  const visibles = []
  for (let i = 0; i < mios.length; i++) {
    const p = mios[i]
    if (contieneTexto(p.nombre + ' ' + p.descripcion, busqueda) && (filtro === 'todos' || p.idEstadoProyecto === filtro)) {
      visibles.push(p)
    }
  }

  return (
    <main className="main-content">
      <Encabezado titulo="Mis proyectos" subtitulo="Consulta los proyectos en los que estás asignado." />

      <section className="summary-section">
        <div className="summary-card"><div className="summary-icon">📁</div><div><span>Proyectos asignados</span><strong>{mios.length}</strong></div></div>
        <div className="summary-card"><div className="summary-icon progress">↗</div><div><span>En progreso</span><strong>{contarProyectosPorEstado(mios, 'En progreso')}</strong></div></div>
        <div className="summary-card"><div className="summary-icon completed">✓</div><div><span>Completados</span><strong>{contarProyectosPorEstado(mios, 'Completado')}</strong></div></div>
      </section>

      <section className="projects-section">
        <div className="section-header">
          <div>
            <h2>Proyectos asignados</h2>
            <p>Visualiza el estado y progreso de cada proyecto.</p>
          </div>
          <div className="filters">
            <div className="search-box">
              <span>⌕</span>
              <input type="text" placeholder="Buscar proyecto..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
            </div>
            <select value={filtro} onChange={(e) => setFiltro(e.target.value)}>
              <option value="todos">Todos los estados</option>
              {estadosProyecto.map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}
            </select>
          </div>
        </div>

        <div className="projects-grid">
          {visibles.map((p) => {
            const estado = p.nombreEstado
            const numTareas = obtenerTareasDeResponsableEnProyecto(usuarioActual.id, p.id).length
            return (
              <article className="project-card" key={p.id}>
                <div className="project-card-header">
                  <div className="project-icon">{obtenerIniciales(p.nombre.replace('Proyecto ', 'P '))}</div>
                  <span className={`status ${CLASE_ESTADO[estado]}`}>{estado}</span>
                </div>
                <div className="project-content">
                  <h3>{p.nombre}</h3>
                  <p className="project-description">{p.descripcion}</p>
                  <div className="project-data">
                    <div><span>Responsable</span><strong>{p.nombreSupervisor}</strong></div>
                    <div><span>Fecha límite</span><strong>{formatearFecha(p.fechaFin)}</strong></div>
                  </div>
                  <div className="progress-section">
                    <div className="progress-label"><span>Progreso</span><strong>{p.avance}%</strong></div>
                    <div className="progress-bar"><div className="progress-fill" style={{ width: `${p.avance}%` }}></div></div>
                  </div>
                </div>
                <div className="project-footer">
                  <span>{numTareas} tareas asignadas</span>
                  <button className="btn-view" onClick={() => navegar(`/empleado/proyectos/${p.id}`)}>Ver proyecto</button>
                </div>
              </article>
            )
          })}
        </div>
        {visibles.length === 0 && <div className="no-results"><h3>No se encontraron proyectos</h3></div>}
      </section>
    </main>
  )
}
