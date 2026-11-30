import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { usarApp } from '../../../Contexto/appContext'
import FormularioIncidencia from '../../../Paginas/Incidencias/formularioIncidencia'
import { tienePermiso } from '../../../Permisos/permisos'
import { formatearFecha, diasRestantes } from '../../../Utilidades/utilidades'
import { obtenerUsuarioPorId } from '../../../Servicios/servicioUsuarios'
import { obtenerIncidenciasPorProyecto, crearIncidencia } from '../../../Servicios/servicioIncidencias'
import foto from '../../../assets/img/foto.jpg'

export default function ResumenGeneral() {
  const { proyecto } = useOutletContext()
  const { sesion, usuarioActual, refrescar } = usarApp()
  const [formularioAbierto, setFormularioAbierto] = useState(false)

  const supervisor = obtenerUsuarioPorId(proyecto.idSupervisor)
  const incidencias = obtenerIncidenciasPorProyecto(proyecto.id)
  const dias = diasRestantes(proyecto.fechaFin)
  const esSupervisor = sesion.rol === 'Supervisor'

  function guardarIncidencia(registro) {
    const resultado = crearIncidencia(registro, usuarioActual.id)
    if (!resultado.exito) {
      alert(resultado.mensaje)
      return
    }
    setFormularioAbierto(false)
    refrescar()
  }

  return (
    <section className="tab-content active" id="resumen">
      <div className="detail-grid">
        <div className="left-column">
          <article className="detail-card">
            <div className="card-header-gray"><span>📅</span> Bloque de fechas</div>
            <div className="card-body">
              <div className="date-row"><strong>Inicio:</strong><span>{formatearFecha(proyecto.fechaInicio)}</span></div>
              <div className="date-row line-below"><strong>Fin estimado:</strong><span>{formatearFecha(proyecto.fechaFin)}</span></div>
              <div className="progress-section">
                <strong>Barra de progreso</strong>
                <div className="progress-bar-container"><div className="progress-fill" style={{ width: `${proyecto.avance}%` }}></div></div>
                <div className="progress-labels">
                  <span className="text-blue"><strong>{proyecto.avance}% completado</strong></span>
                  {!esSupervisor && <span className="text-gray">{dias} días restantes</span>}
                </div>
              </div>
            </div>
          </article>

          <article className="detail-card mt-20">
            <div className="card-header-gray"><span>👤</span> {esSupervisor ? 'Personal responsable' : 'Supervisor del proyecto'}</div>
            <div className="card-body">
              <div className="person-profile">
                <div className="person-avatar"><img src={foto} alt="Avatar" /></div>
                <div className="person-info">
                  <span className="role text-blue">{esSupervisor ? 'SUPERVISOR A CARGO' : 'SUPERVISOR'}</span>
                  <strong>{supervisor ? supervisor.nombre : 'Sin supervisor'}</strong>
                </div>
              </div>
              {!esSupervisor && (
                <>
                  <div className="contact-row line-above"><span>📞</span> {supervisor ? supervisor.telefono : '-'}</div>
                  <div className="contact-row"><span>✉️</span> {supervisor ? supervisor.correo : '-'}</div>
                </>
              )}
            </div>
          </article>
        </div>

        <div className="right-column">
          <article className="detail-card h-100">
            <div className="card-header-gray"><span>⚠️</span> Incidencias o novedades</div>
            <div className="card-body d-flex-col">
              <ul className="incidence-list">
                {incidencias.map((i) => (
                  <li key={i.clave}>
                    <span className="incidence-date">{formatearFecha(i.fecha)}</span>
                    <span className="incidence-desc">{i.titulo}</span>
                  </li>
                ))}
                {incidencias.length === 0 && <li><span className="incidence-desc">Este proyecto no tiene incidencias registradas.</span></li>}
              </ul>
              {tienePermiso(sesion.rol, 'incidencia', 'crear') && (
                <div className="button-container">
                  <button type="button" className="btn-register-incidence" onClick={() => setFormularioAbierto(true)}>
                    <span className="btn-icon">+</span> {esSupervisor ? 'REGISTRAR INCIDENCIA' : 'REGISTRAR INCIDENCIA O NOVEDAD'}
                  </button>
                </div>
              )}
            </div>
          </article>
        </div>
      </div>

      {formularioAbierto && <FormularioIncidencia idProyectoFijo={proyecto.id} alGuardar={guardarIncidencia} alCerrar={() => setFormularioAbierto(false)} />}
    </section>
  )
}
