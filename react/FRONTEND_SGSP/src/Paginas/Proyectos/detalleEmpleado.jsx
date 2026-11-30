import { useNavigate, useParams } from 'react-router-dom'
import { usarApp } from '../../Contexto/appContext'
import { usarEstilos, bloquePagina } from '../../Utilidades/usarEstilos'
import Encabezado from '../../Componentes/ui/encabezado'
import { formatearFecha, obtenerIniciales } from '../../Utilidades/utilidades'
import { obtenerProyectoPorId, puedeVerProyecto } from '../../Servicios/servicioProyectos'
import { obtenerTareasDeResponsableEnProyecto } from '../../Servicios/servicioTareas'
import estiloTareas from '../../assets/css/tareas-empleado.css?inline'
import estiloDetalle from '../../assets/css/proyecto-detalle-empleado.css?inline'

const CLASE_ESTADO_PROYECTO = { 'En progreso': 'status-progress', Completado: 'status-completed', Pendiente: 'status-pending' }
const CLASE_PRIORIDAD = { Alta: 'high', Media: 'medium', Baja: 'low' }
const CLASE_ESTADO_TAREA = { Pendiente: 'pending', 'En progreso': 'progress', Completada: 'completed' }

export default function DetalleEmpleado() {
  usarEstilos(bloquePagina('detalle-empleado-tareas', estiloTareas), bloquePagina('detalle-empleado', estiloDetalle))
  const { id } = useParams()
  const navegar = useNavigate()
  const { usuarioActual } = usarApp()

  const volver = (
    <button type="button" className="btn-back" onClick={() => navegar('/empleado/proyectos')}>← Volver a mis proyectos</button>
  )
  const proyecto = obtenerProyectoPorId(id)

  if (!proyecto || !puedeVerProyecto('Empleado', usuarioActual.id, id)) {
    return (
      <main className="main-content">
        <Encabezado
          titulo={proyecto ? 'No tienes acceso a este proyecto' : 'Proyecto no encontrado'}
          subtitulo={proyecto ? 'Solo puedes ver los proyectos que tienes asignados.' : 'El proyecto no existe o fue eliminado.'}
          antesDelTitulo={volver}
        />
      </main>
    )
  }

  const estado = proyecto.nombreEstado
  const misTareas = obtenerTareasDeResponsableEnProyecto(usuarioActual.id, proyecto.id)

  return (
    <main className="main-content">
      <Encabezado titulo={proyecto.nombre} subtitulo="Consulta la información y las tareas de este proyecto." antesDelTitulo={volver} />

      <section className="detail-card">
        <div className="detail-card-header">
          <div className="project-icon">{obtenerIniciales(proyecto.nombre.replace('Proyecto ', 'P '))}</div>
          <span className={`status ${CLASE_ESTADO_PROYECTO[estado] || 'status-pending'}`}>{estado}</span>
        </div>
        <p className="project-description">{proyecto.descripcion}</p>
        <div className="project-data">
          <div><span>Responsable</span><strong>{proyecto.nombreSupervisor}</strong></div>
          <div><span>Fecha límite</span><strong>{formatearFecha(proyecto.fechaFin)}</strong></div>
        </div>
        <div className="progress-section">
          <div className="progress-label"><span>Progreso general</span><strong>{proyecto.avance}%</strong></div>
          <div className="progress-bar"><div className={`progress-fill${proyecto.avance === 100 ? ' completed-fill' : ''}`} style={{ width: `${proyecto.avance}%` }}></div></div>
        </div>
      </section>

      <section className="tasks-card">
        <div className="tasks-card-header">
          <h2>Tareas de este proyecto</h2>
          <p>Estas son tus tareas asignadas dentro de este proyecto. Para actualizarlas, ve a "Mis tareas".</p>
        </div>
        <div className="table-responsive">
          <table className="tasks-table">
            <thead><tr><th>Tarea</th><th>Prioridad</th><th>Fecha límite</th><th>Estado</th></tr></thead>
            <tbody>
              {misTareas.map((t) => {
                const estadoTarea = t.nombreEstado
                return (
                  <tr key={t.clave}>
                    <td>
                      <div className="task-name">
                        <div className="task-icon">{t.nombre[0]}</div>
                        <div><strong>{t.nombre}</strong><span>{t.descripcion}</span></div>
                      </div>
                    </td>
                    <td><span className={`priority ${CLASE_PRIORIDAD[t.prioridad]}`}>{t.prioridad}</span></td>
                    <td className="date">{formatearFecha(t.fechaLimite)}</td>
                    <td><span className={`task-status ${CLASE_ESTADO_TAREA[estadoTarea] || 'pending'}`}>{estadoTarea}</span></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {misTareas.length === 0 && (
            <p style={{ padding: 20, textAlign: 'center', color: 'var(--color-gray)', fontSize: 12 }}>No tienes tareas asignadas en este proyecto.</p>
          )}
        </div>
      </section>
    </main>
  )
}
