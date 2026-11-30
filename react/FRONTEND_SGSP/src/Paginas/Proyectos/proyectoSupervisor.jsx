import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { usarApp } from '../../Contexto/appContext'
import { usarEstilos, bloquePagina } from '../../Utilidades/usarEstilos'
import Encabezado from '../../Componentes/ui/encabezado'
import { formatearFecha, contieneTexto } from '../../Utilidades/utilidades'
import { obtenerProyectosVisibles, contarProyectosPorEstado } from '../../Servicios/servicioProyectos'
import { obtenerCatalogo } from '../../Servicios/servicioCatalogos'
import estilos from '../../assets/css/proyectos-supervisor.css?inline'

const CLASE_ESTADO = { 'En progreso': 'status-progress', Completado: 'status-completed', Pendiente: 'status-warning' }

export default function ProyectoSupervisor() {
  usarEstilos(bloquePagina('proyectos-supervisor', estilos))
  const navegar = useNavigate()
  const { usuarioActual } = usarApp()
  const [busqueda, setBusqueda] = useState('')
  const [filtro, setFiltro] = useState('all')

  const estadosProyecto = obtenerCatalogo('estadosProyecto')
  const mios = obtenerProyectosVisibles('Supervisor', usuarioActual.id)

  const visibles = []
  for (let i = 0; i < mios.length; i++) {
    const p = mios[i]
    if (contieneTexto(p.nombre + ' ' + p.nombreCliente, busqueda) && (filtro === 'all' || p.idEstadoProyecto === filtro)) {
      visibles.push(p)
    }
  }

  const resumen = [
    { clase: 'blue', icono: '📁', texto: 'Total de proyectos', valor: mios.length },
    { clase: 'green', icono: '📈', texto: 'En progreso', valor: contarProyectosPorEstado(mios, 'En progreso') },
    { clase: 'orange', icono: '⚠️', texto: 'Pendientes', valor: contarProyectosPorEstado(mios, 'Pendiente') },
    { clase: 'purple', icono: '✅', texto: 'Completados', valor: contarProyectosPorEstado(mios, 'Completado') },
  ]

  return (
    <main className="main-content">
      <Encabezado titulo="Proyectos" subtitulo="Consulta y supervisa los proyectos que tienes asignados" />

      <section className="project-stats">
        {resumen.map((r) => (
          <div className="project-stat-card" key={r.texto}>
            <div className={`project-stat-icon ${r.clase}`}>{r.icono}</div>
            <div><span>{r.texto}</span><strong>{r.valor}</strong></div>
          </div>
        ))}
      </section>

      <section className="projects-container">
        <div className="projects-header">
          <div>
            <h2>Mis proyectos</h2>
            <p>Proyectos actualmente bajo tu supervisión</p>
          </div>
          <div className="project-search">
            <span>🔎</span>
            <input type="text" placeholder="Buscar proyecto..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
          </div>
        </div>

        <div className="project-filters">
          <button className={`filter-button${filtro === 'all' ? ' active' : ''}`} onClick={() => setFiltro('all')}>Todos</button>
          {estadosProyecto.map((e) => (
            <button key={e.id} className={`filter-button${filtro === String(e.id) ? ' active' : ''}`} onClick={() => setFiltro(String(e.id))}>{e.nombre}</button>
          ))}
        </div>

        <div className="projects-grid">
          {visibles.map((p) => {
            const estado = p.nombreEstado
            return (
              <article className="project-card" key={p.id}>
                <div className="project-card-header">
                  <div className="project-icon">🏗️</div>
                  <span className={`status ${CLASE_ESTADO[estado]}`}>{estado}</span>
                </div>
                <h3>{p.nombre}</h3>
                <p className="project-location">🏢 {p.nombreCliente}</p>
                <div className="project-details">
                  <div><span>Inicio</span><strong>{formatearFecha(p.fechaInicio)}</strong></div>
                  <div><span>Finalización</span><strong>{formatearFecha(p.fechaFin)}</strong></div>
                </div>
                <div className="project-progress">
                  <div className="progress-header"><span>Avance</span><strong>{p.avance}%</strong></div>
                  <div className="progress"><div className="progress-bar" style={{ width: `${p.avance}%` }}></div></div>
                </div>
                <div className="project-footer">
                  <span>👷 {p.nombreSupervisor}</span>
                  <button className="view-project" onClick={() => navegar(`/supervisor/proyectos/${p.id}`)}>Ver proyecto</button>
                </div>
              </article>
            )
          })}
        </div>
        {visibles.length === 0 && <p className="sgsp-vacio">No se encontraron proyectos.</p>}
      </section>
    </main>
  )
}
