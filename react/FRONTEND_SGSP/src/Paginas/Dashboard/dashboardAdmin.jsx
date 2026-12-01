import { Link, useNavigate } from 'react-router-dom'
import Encabezado from '../../Componentes/ui/encabezado'
import { claseEstado } from '../../Utilidades/utilidades'
import { obtenerResumenAdmin } from "../../Servicios/serviciosDashboard";

export default function DashboardAdmin() {
  const navegar = useNavigate()

  const resumen = obtenerResumenAdmin()
  const proyectos = resumen.proyectos
  const materialesBajos = resumen.materialesAgotados
  const ultimoProyecto = resumen.ultimoProyecto
  const ultimaTarea = resumen.ultimaTareaCompletada
  const ultimoUsuario = resumen.ultimoUsuario

  const tarjetas = [
    { clase: 'blue', icono: '▣', titulo: 'Proyectos', valor: resumen.totalProyectos, detalle: 'Registrados en el sistema' },
    { clase: 'green', icono: '👥', titulo: 'Empleados', valor: resumen.totalUsuarios, detalle: 'Usuarios del sistema' },
    { clase: 'orange', icono: '✓', titulo: 'Tareas pendientes', valor: resumen.tareasPendientes, detalle: 'Sin completar' },
    { clase: 'purple', icono: '▤', titulo: 'Materiales', valor: resumen.totalMateriales, detalle: `${materialesBajos.length} agotados` },
  ]

  return (
    <main className="main-content">
      <Encabezado titulo="Dashboard" subtitulo="Bienvenido al Sistema de Gestión y Seguimiento de Proyectos" />

      <section className="dashboard-cards">
        {tarjetas.map((t) => (
          <article className="dashboard-card" key={t.titulo}>
            <div className={`card-icon ${t.clase}`}>{t.icono}</div>
            <div className="card-information">
              <span>{t.titulo}</span>
              <strong>{t.valor}</strong>
              <small>{t.detalle}</small>
            </div>
          </article>
        ))}
      </section>

      <section className="dashboard-grid">
        <div className="dashboard-panel">
          <div className="panel-header">
            <div>
              <h2>Proyectos recientes</h2>
              <p>Últimos proyectos registrados</p>
            </div>
            <Link to="/admin/proyectos">Ver todos</Link>
          </div>
          <div className="table-container">
            <table>
              <thead><tr><th>Proyecto</th><th>Supervisor</th><th>Estado</th><th>Avance</th></tr></thead>
              <tbody>
                {proyectos.map((p) => (
                  <tr key={p.id} style={{ cursor: 'pointer' }} title="Abrir proyecto" onClick={() => navegar(`/admin/proyectos/${p.id}`)}>
                    <td><strong>{p.nombre}</strong></td>
                    <td>{p.nombreSupervisor}</td>
                    <td><span className={`status ${claseEstado(p.nombreEstado)}`}>{p.nombreEstado}</span></td>
                    <td>{p.avance}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="dashboard-panel activity-panel">
          <div className="panel-header">
            <div>
              <h2>Actividad reciente</h2>
              <p>Últimos movimientos del sistema</p>
            </div>
          </div>
          <div className="activity-list">
            {ultimoProyecto && (
              <div className="activity-item"><div className="activity-icon blue">+</div><div><strong>Proyecto registrado</strong><span>{ultimoProyecto.nombre}</span></div></div>
            )}
            {ultimaTarea && (
              <div className="activity-item"><div className="activity-icon green">✓</div><div><strong>Tarea completada</strong><span>{ultimaTarea.nombre}</span></div></div>
            )}
            {materialesBajos[0] && (
              <div className="activity-item"><div className="activity-icon orange">!</div><div><strong>Material agotado</strong><span>{materialesBajos[0].nombre}</span></div></div>
            )}
            {ultimoUsuario && (
              <div className="activity-item"><div className="activity-icon purple">👤</div><div><strong>Usuario registrado</strong><span>{ultimoUsuario.nombre}</span></div></div>
            )}
          </div>
        </div>
      </section>
    </main>
  )
}
