import { Link, useNavigate } from 'react-router-dom'
import { usarApp } from '../../Contexto/appContext'
import Encabezado from '../../Componentes/ui/encabezado'
import { obtenerResumenSupervisor } from "../../Servicios/serviciosDashboard";

const CLASE_ESTADO = { 'En progreso': 'status-progress', Completado: 'status-completed', Pendiente: 'status-warning' }

export default function DashboardSupervisor() {
  const navegar = useNavigate()
  const { usuarioActual } = usarApp()

  const resumen = obtenerResumenSupervisor(usuarioActual.id)
  const misProyectos = resumen.misProyectos
  const tareasPend = resumen.tareasPendientes
  const incAbiertas = resumen.incidenciasAbiertas
  const porcentaje = resumen.porcentajeMateriales

  const tarjetas = [
    { clase: 'blue', icono: '📁', titulo: 'Proyectos asignados', valor: misProyectos.length, detalle: 'Proyectos bajo supervisión' },
    { clase: 'green', icono: '✅', titulo: 'Tareas pendientes', valor: tareasPend.length, detalle: 'Sin completar' },
    { clase: 'orange', icono: '⚠️', titulo: 'Incidencias abiertas', valor: incAbiertas.length, detalle: 'Requieren revisión' },
    { clase: 'purple', icono: '📦', titulo: 'Materiales disponibles', valor: `${porcentaje}%`, detalle: 'Inventario disponible' },
  ]

  return (
    <main className="main-content">
      <Encabezado titulo="Dashboard" subtitulo="Resumen general de tus proyectos" />

      <section className="stats-grid">
        {tarjetas.map((t) => (
          <article className="stat-card" key={t.titulo}>
            <div className={`stat-icon ${t.clase}`}>{t.icono}</div>
            <div className="stat-info">
              <span className="stat-title">{t.titulo}</span>
              <strong className="stat-number">{t.valor}</strong>
              <small className="stat-description">{t.detalle}</small>
            </div>
          </article>
        ))}
      </section>

      <section className="dashboard-content">
        <div className="content-card projects-card">
          <div className="card-header">
            <div>
              <h2>Proyectos en seguimiento</h2>
              <p>Estado actual de los proyectos asignados</p>
            </div>
            <Link to="/supervisor/proyectos" className="view-link">Ver todos</Link>
          </div>
          <div className="table-container">
            <table>
              <thead><tr><th>Proyecto</th><th>Cliente</th><th>Estado</th><th>Avance</th></tr></thead>
              <tbody>
                {misProyectos.map((p) => {
                  const estado = p.nombreEstado
                  return (
                    <tr key={p.id} style={{ cursor: 'pointer' }} title="Abrir proyecto" onClick={() => navegar(`/supervisor/proyectos/${p.id}`)}>
                      <td><strong>{p.nombre}</strong></td>
                      <td>{p.nombreCliente}</td>
                      <td><span className={`status ${CLASE_ESTADO[estado]}`}>{estado}</span></td>
                      <td>
                        <div className="progress-wrapper">
                          <div className="progress"><div className="progress-bar" style={{ width: `${p.avance}%` }}></div></div>
                          <span>{p.avance}%</span>
                        </div>
                      </td>
                    </tr>
                  )
                })}
                {misProyectos.length === 0 && <tr><td colSpan="4" className="sgsp-vacio">No tienes proyectos asignados.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>

        <div className="content-card activity-card">
          <div className="card-header">
            <div>
              <h2>Actividad reciente</h2>
              <p>Últimos movimientos</p>
            </div>
          </div>
          <div className="activity-list">
            {tareasPend[0] && (
              <div className="activity-item"><div className="activity-icon green">✓</div><div className="activity-info"><strong>Tarea por completar</strong><span>{tareasPend[0].nombre}</span><small>{tareasPend[0].nombreProyecto}</small></div></div>
            )}
            {incAbiertas[0] && (
              <div className="activity-item"><div className="activity-icon orange">!</div><div className="activity-info"><strong>Incidencia reportada</strong><span>{incAbiertas[0].titulo}</span><small>{incAbiertas[0].nombreProyecto}</small></div></div>
            )}
            {misProyectos[0] && (
              <div className="activity-item"><div className="activity-icon blue">+</div><div className="activity-info"><strong>Proyecto asignado</strong><span>{misProyectos[0].nombre}</span><small>{misProyectos[0].nombreCliente}</small></div></div>
            )}
          </div>
        </div>
      </section>
    </main>
  )
}
