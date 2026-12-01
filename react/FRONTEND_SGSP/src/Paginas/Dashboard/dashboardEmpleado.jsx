import { Link, useNavigate } from 'react-router-dom'
import { usarApp } from '../../Contexto/appContext'
import Encabezado from '../../Componentes/ui/encabezado'
import { fechaCorta } from '../../Utilidades/utilidades'
import { obtenerResumenEmpleado } from "../../Servicios/serviciosDashboard";

export default function DashboardEmpleado() {
  const navegar = useNavigate()
  const { usuarioActual } = usarApp()

  const resumen = obtenerResumenEmpleado(usuarioActual.id)
  const misTareas = resumen.misTareas
  const pendientes = resumen.pendientes
  const completadas = resumen.completadas
  const misProyectos = resumen.misProyectos
  const pendientesRecientes = []
  for (let i = 0; i < pendientes.length && i < 4; i++) {
    pendientesRecientes.push(pendientes[i])
  }

  const tarjetas = [
    { clase: 'projects', icono: '📁', texto: 'Proyectos asignados', valor: misProyectos.length },
    { clase: 'tasks', icono: '✓', texto: 'Tareas asignadas', valor: misTareas.length },
    { clase: 'pending', icono: '⏱', texto: 'Tareas pendientes', valor: pendientes.length },
    { clase: 'completed', icono: '✓', texto: 'Tareas completadas', valor: completadas.length },
  ]

  return (
    <main className="main-content">
      <Encabezado titulo={`Hola, ${usuarioActual.nombre.split(' ')[0]}`} subtitulo="Este es el resumen de tus actividades." />

      <section className="dashboard-section">
        <div className="section-title">
          <div>
            <h2>Resumen general</h2>
            <p>Estado actual de tus actividades</p>
          </div>
        </div>
        <div className="stats-grid">
          {tarjetas.map((t) => (
            <div className="stat-card" key={t.texto}>
              <div className={`stat-icon ${t.clase}`}>{t.icono}</div>
              <div className="stat-info"><span>{t.texto}</span><strong>{t.valor}</strong></div>
            </div>
          ))}
        </div>
      </section>

      <section className="dashboard-grid">
        <div className="dashboard-card tasks-card">
          <div className="card-header">
            <div>
              <h3>Mis tareas</h3>
              <p>Tareas que requieren tu atención</p>
            </div>
            <Link to="/empleado/tareas">Ver todas</Link>
          </div>
          <div className="task-list">
            {pendientesRecientes.map((t) => (
              <div className="task-item" key={t.clave}>
                <div className={`task-status ${t.nombreEstado === 'En progreso' ? 'progress-status' : 'pending-status'}`}></div>
                <div className="task-content"><strong>{t.nombre}</strong><span>{t.nombreProyecto}</span></div>
                <div className="task-date"><span>Fecha límite</span><strong>{fechaCorta(t.fechaLimite)}</strong></div>
              </div>
            ))}
            {pendientes.length === 0 && <p className="sgsp-vacio">No tienes tareas pendientes 🎉</p>}
          </div>
        </div>

        <div className="dashboard-card progress-card">
          <div className="card-header">
            <div>
              <h3>Progreso de proyectos</h3>
              <p>Avance de tus proyectos asignados</p>
            </div>
          </div>
          <div className="project-progress">
            {misProyectos.map((p) => (
              <div className="progress-info" key={p.id} style={{ cursor: 'pointer' }} title="Abrir proyecto" onClick={() => navegar(`/empleado/proyectos/${p.id}`)}>
                <div><strong>{p.nombre}</strong><span>{p.avance}%</span></div>
                <div className="progress-bar"><div className="progress-fill" style={{ width: `${p.avance}%` }}></div></div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
