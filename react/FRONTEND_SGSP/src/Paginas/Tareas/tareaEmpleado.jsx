import { useState } from 'react'
import { usarApp } from '../../Contexto/appContext'
import { usarEstilos, bloquePagina } from '../../Utilidades/usarEstilos'
import Encabezado from '../../Componentes/ui/encabezado'
import { formatearFecha, contieneTexto } from '../../Utilidades/utilidades'
import { obtenerTareasDeResponsable, avanzarEstadoTarea, contarTareasPorEstado } from '../../Servicios/servicioTareas'
import { obtenerCatalogo } from '../../Servicios/servicioCatalogos'
import estilos from '../../assets/css/tareas-empleado.css?inline'

const CLASE_PRIORIDAD = { Alta: 'high', Media: 'medium', Baja: 'low' }
const CLASE_ESTADO = { Pendiente: 'pending', 'En progreso': 'progress', Completada: 'completed' }

export default function TareaEmpleado() {
  usarEstilos(bloquePagina('tareas-empleado', estilos))
  const { usuarioActual, refrescar } = usarApp()

  const [busqueda, setBusqueda] = useState('')
  const [filtroEstado, setFiltroEstado] = useState('todos')

  const estadosTarea = obtenerCatalogo('estadosTarea')
  const misTareas = obtenerTareasDeResponsable(usuarioActual.id)

  const visibles = []
  for (let i = 0; i < misTareas.length; i++) {
    const t = misTareas[i]
    const texto = t.nombre + ' ' + t.descripcion + ' ' + t.nombreProyecto
    if (contieneTexto(texto, busqueda) && (filtroEstado === 'todos' || t.idEstadoTarea === filtroEstado)) {
      visibles.push(t)
    }
  }

  function avanzarEstado(tarea) {
    avanzarEstadoTarea(tarea.idProyecto, tarea.numero)
    refrescar()
  }

  const resumen = [
    { clase: 'total', icono: '✓', texto: 'Total de tareas', valor: misTareas.length },
    { clase: 'pending', icono: '⏱', texto: 'Pendientes', valor: contarTareasPorEstado(misTareas, 'Pendiente') },
    { clase: 'progress', icono: '↗', texto: 'En progreso', valor: contarTareasPorEstado(misTareas, 'En progreso') },
    { clase: 'completed', icono: '✓', texto: 'Completadas', valor: contarTareasPorEstado(misTareas, 'Completada') },
  ]

  return (
    <main className="main-content">
      <Encabezado titulo="Mis tareas" subtitulo="Consulta y actualiza las tareas que tienes asignadas." />

      <section className="task-summary">
        {resumen.map((r) => (
          <div className="summary-card" key={r.texto}>
            <div className={`summary-icon ${r.clase}`}>{r.icono}</div>
            <div><span>{r.texto}</span><strong>{r.valor}</strong></div>
          </div>
        ))}
      </section>

      <section className="tasks-section">
        <div className="section-header">
          <div>
            <h2>Tareas asignadas</h2>
            <p>Administra las actividades que tienes pendientes.</p>
          </div>
          <div className="filters">
            <div className="search-box">
              <span>⌕</span>
              <input type="text" placeholder="Buscar tarea..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
            </div>
            <select value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value)}>
              <option value="todos">Todos los estados</option>
              {estadosTarea.map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}
            </select>
          </div>
        </div>

        <div className="tasks-container">
          <div className="table-responsive">
            <table className="tasks-table">
              <thead>
                <tr><th>Tarea</th><th>Proyecto</th><th>Prioridad</th><th>Fecha límite</th><th>Estado</th><th>Acción</th></tr>
              </thead>
              <tbody>
                {visibles.map((t) => {
                  const estado = t.nombreEstado
                  return (
                    <tr key={t.clave}>
                      <td>
                        <div className="task-name">
                          <div className="task-icon">{t.nombre[0]}</div>
                          <div><strong>{t.nombre}</strong><span>{t.descripcion}</span></div>
                        </div>
                      </td>
                      <td><span className="project-name">{t.nombreProyecto}</span></td>
                      <td><span className={`priority ${CLASE_PRIORIDAD[t.prioridad]}`}>{t.prioridad}</span></td>
                      <td><span className="date">{formatearFecha(t.fechaLimite)}</span></td>
                      <td><span className={`task-status ${CLASE_ESTADO[estado] || 'pending'}`}>{estado}</span></td>
                      <td>
                        <button className="btn-status" disabled={estado === 'Completada'} onClick={() => avanzarEstado(t)}>
                          {estado === 'Completada' ? 'Hecho' : 'Actualizar'}
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            {visibles.length === 0 && (
              <div className="no-results">
                <div>🔎</div>
                <h3>No se encontraron tareas</h3>
                <p>Intenta cambiar los filtros de búsqueda.</p>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  )
}
