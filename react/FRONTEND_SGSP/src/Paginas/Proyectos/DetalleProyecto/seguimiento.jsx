import { useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { usarApp } from '../../../Contexto/appContext'
import VentanaFormulario, { Campo, AccionesFormulario } from '../../../Componentes/ui/modal'
import FormularioIncidencia from '../../../Paginas/Incidencias/formularioIncidencia'
import { tienePermiso } from '../../../Permisos/permisos'
import { formatearFecha, confirmar, diasRestantes, PRIORIDADES } from '../../../Utilidades/utilidades'
import { obtenerPersonalDeProyecto } from '../../../Servicios/servicioAsignaciones'
import {
  obtenerTareasPorProyecto,
  obtenerTareasSinAsignar,
  obtenerCronogramaProyecto,
  contarTareasPorEstado,
  crearTarea,
  actualizarTarea,
  asignarTarea as asignarTareaServicio,
  eliminarTarea,
} from '../../../Servicios/servicioTareas'
import { obtenerIncidenciasPorProyecto, crearIncidencia, actualizarIncidencia, eliminarIncidencia } from '../../../Servicios/servicioIncidencias'
import { obtenerCatalogo } from '../../../Servicios/servicioCatalogos'

const FORMULARIO_TAREA_VACIO = { nombre: '', descripcion: '', idResponsable: '', fechaLimite: '', prioridad: 'Media', idEstadoTarea: '' }
const CLASE_BADGE = { Pendiente: 'badge-pending', 'En progreso': 'badge-in-progress', Completada: 'badge-blue-light' }

export default function Seguimiento() {
  const { proyecto, puedeGestionar, rutaProyecto, nombreEstado } = useOutletContext()
  const { sesion, usuarioActual, refrescar } = usarApp()

  const [textoNuevaTarea, setTextoNuevaTarea] = useState('')
  const [ventanaTarea, setVentanaTarea] = useState(false)
  const [tareaEditando, setTareaEditando] = useState(null)
  const [formularioTarea, setFormularioTarea] = useState(FORMULARIO_TAREA_VACIO)
  const [tareaPorAsignar, setTareaPorAsignar] = useState(null)
  const [idPersonaAsignar, setIdPersonaAsignar] = useState('')
  const [ventanaIncidencia, setVentanaIncidencia] = useState(false)
  const [incidenciaEditando, setIncidenciaEditando] = useState(null)
  const [detalleAbierto, setDetalleAbierto] = useState(null)

  const asignaciones = obtenerPersonalDeProyecto(proyecto.id)
  const personal = []
  for (let i = 0; i < asignaciones.length; i++) {
    personal.push({ id: asignaciones[i].idUsuario, nombre: asignaciones[i].nombre, nombreEspecialidad: asignaciones[i].nombreEspecialidad })
  }
  const tareas = obtenerTareasPorProyecto(proyecto.id)
  const sinAsignar = obtenerTareasSinAsignar(proyecto.id)
  const cronograma = obtenerCronogramaProyecto(proyecto.id)
  const hechas = contarTareasPorEstado(tareas, 'Completada')
  const incidencias = obtenerIncidenciasPorProyecto(proyecto.id)
  const estadosTarea = obtenerCatalogo('estadosTarea')
  const puedeIncidencias = tienePermiso(sesion.rol, 'incidencia', 'crear')

  const cambiarTarea = (campo) => (e) => setFormularioTarea({ ...formularioTarea, [campo]: e.target.value })

  function abrirTarea(tarea, nombreInicial = '') {
    setTareaEditando(tarea)
    if (tarea) {
      setFormularioTarea({
        nombre: tarea.nombre,
        descripcion: tarea.descripcion,
        idResponsable: tarea.idResponsable ? tarea.idResponsable : '',
        fechaLimite: tarea.fechaLimite,
        prioridad: tarea.prioridad,
        idEstadoTarea: tarea.idEstadoTarea,
      })
    } else {
      let primerEstado = ''
      if (estadosTarea.length > 0) {
        primerEstado = estadosTarea[0].id
      }
      setFormularioTarea({ ...FORMULARIO_TAREA_VACIO, nombre: nombreInicial, idEstadoTarea: primerEstado })
    }
    setVentanaTarea(true)
  }

  function guardarTarea(evento) {
    evento.preventDefault()
    if (!formularioTarea.nombre.trim() || !formularioTarea.fechaLimite) {
      alert('Escribe el nombre de la tarea y su fecha límite.')
      return
    }
    const datos = {
      nombre: formularioTarea.nombre,
      descripcion: formularioTarea.descripcion,
      idResponsable: formularioTarea.idResponsable,
      fechaLimite: formularioTarea.fechaLimite,
      prioridad: formularioTarea.prioridad,
      idEstadoTarea: formularioTarea.idEstadoTarea,
    }

    let resultado
    if (tareaEditando) {
      resultado = actualizarTarea(tareaEditando.idProyecto, tareaEditando.numero, datos)
    } else {
      resultado = crearTarea({ ...datos, idProyecto: proyecto.id })
    }
    if (!resultado.exito) {
      alert(resultado.mensaje)
      return
    }
    setVentanaTarea(false)
    setTextoNuevaTarea('')
    refrescar()
  }

  function borrarTarea(tarea) {
    if (confirmar(`¿Eliminar la tarea "${tarea.nombre}"?`)) {
      eliminarTarea(tarea.idProyecto, tarea.numero)
      refrescar()
    }
  }

  function asignarTarea(evento) {
    evento.preventDefault()
    if (!idPersonaAsignar) return
    asignarTareaServicio(tareaPorAsignar.idProyecto, tareaPorAsignar.numero, idPersonaAsignar)
    setTareaPorAsignar(null)
    setIdPersonaAsignar('')
    refrescar()
  }

  function guardarIncidencia(registro) {
    let resultado
    if (incidenciaEditando) {
      resultado = actualizarIncidencia(incidenciaEditando.idProyecto, incidenciaEditando.numero, registro)
    } else {
      resultado = crearIncidencia(registro, usuarioActual.id)
    }
    if (!resultado.exito) {
      alert(resultado.mensaje)
      return
    }
    setVentanaIncidencia(false)
    refrescar()
  }

  function borrarIncidencia(i) {
    if (confirmar(`¿Eliminar la incidencia "${i.titulo}"?`)) {
      eliminarIncidencia(i.idProyecto, i.numero)
      refrescar()
    }
  }

  return (
    <section className="seguimiento-grid">
      <div className="seg-col-left">
        <div className="seg-card">
          <div className="card-body">
            <h3 className="card-title">Progreso General</h3>
            <div className="progress-top-info">
              <span className="badge-blue-light">{nombreEstado.toUpperCase()}</span>
              <span className="progress-percent text-blue">{proyecto.avance}%</span>
            </div>
            <div className="progress-bar-bg"><div className="progress-bar-fill" style={{ width: `${proyecto.avance}%` }}></div></div>
            <p className="days-left">Días restantes: <strong>{diasRestantes(proyecto.fechaFin)}</strong></p>
          </div>
        </div>

        <div className="seg-card mt-20">
          <div className="card-body">
            <h3 className="card-title">Personal en Sitio</h3>
            <ul className="personnel-list">
              {personal.map((u) => (
                <li key={u.id}><span>{u.nombre}</span><span className="role-badge">{u.nombreEspecialidad}</span></li>
              ))}
              {personal.length === 0 && <li><span>Aún no hay personal asignado.</span></li>}
            </ul>
          </div>
        </div>

        {puedeGestionar && (
          <div className="seg-card mt-20 no-padding">
            <div className="card-header-blue"><h3>ASIGNAR TAREAS</h3></div>
            <div className="card-body padding-20">
              <label className="task-label">NUEVA TAREA</label>
              <div className="task-input-group">
                <input type="text" placeholder="Ej: Pintado de fachada sur" value={textoNuevaTarea} onChange={(e) => setTextoNuevaTarea(e.target.value)} />
                <button type="button" className="btn-add-orange" onClick={() => abrirTarea(null, textoNuevaTarea)}>+</button>
              </div>
              <label className="task-label mt-20">TAREAS POR ASIGNAR</label>
              <div className="unassigned-tasks">
                {sinAsignar.map((t) => (
                  <div key={t.clave} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #e2e8f0' }}>
                    <span>{t.nombre}</span>
                    <button type="button" className="btn-assign-task" style={{ background: 'transparent', border: 'none', color: '#0073a8', fontSize: 24, cursor: 'pointer' }} title="Asignar tarea a personal" onClick={() => { setTareaPorAsignar(t); setIdPersonaAsignar('') }}>+</button>
                  </div>
                ))}
                {sinAsignar.length === 0 && <p style={{ color: '#94a3b8', fontSize: 13 }}>No hay tareas por asignar.</p>}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="seg-col-right">
        <div className="seg-card">
          <div className="card-header-flex">
            <h3 className="card-title-upper">INCIDENCIAS O NOVEDADES</h3>
            <span className="badge-blue-dark">{incidencias.length} REGISTROS</span>
          </div>
          <div className="card-body padding-0">
            <ul className="incidence-list-clean">
              {incidencias.map((i) => (
                <li key={i.clave} style={{ flexWrap: 'wrap' }}>
                  <span className="inc-date">{formatearFecha(i.fecha)}</span>
                  <span className="inc-desc">{i.titulo}</span>
                  <a href="#detalle" className="inc-details" onClick={(e) => { e.preventDefault(); setDetalleAbierto(detalleAbierto === i.clave ? null : i.clave) }}>Detalles v</a>
                  {puedeIncidencias && (
                    <span style={{ marginLeft: 8 }}>
                      <button type="button" className="sgsp-boton-link" title="Editar" onClick={() => { setIncidenciaEditando(i); setVentanaIncidencia(true) }}>✎</button>{' '}
                      <button type="button" className="sgsp-boton-link" title="Eliminar" onClick={() => borrarIncidencia(i)}>🗑</button>
                    </span>
                  )}
                  {detalleAbierto === i.clave && (
                    <div style={{ flexBasis: '100%', fontSize: 12, color: '#64748b', padding: '6px 0' }}>
                      {i.categoria} · Prioridad {i.prioridad} · {i.estado}. {i.descripcion}
                    </div>
                  )}
                </li>
              ))}
              {incidencias.length === 0 && <li><span className="inc-desc">No hay incidencias registradas.</span></li>}
            </ul>
            {puedeIncidencias && (
              <div className="incidence-action">
                <button type="button" className="btn-orange-full" onClick={() => { setIncidenciaEditando(null); setVentanaIncidencia(true) }}>
                  <span className="plus-icon">+</span> Registrar incidencia o novedad
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="seg-card mt-20">
          <div className="card-header-flex gray-bg">
            <h3 className="card-title-upper">SEGUIMIENTO DE TAREAS</h3>
            <Link to={rutaProyecto} className="view-more">Volver al resumen</Link>
          </div>
          <div className="card-body">
            <div className="task-list">
              {cronograma.map((t) => {
                const estado = t.nombreEstado
                const responsable = t.idResponsable
                return (
                  <div className="task-item" key={t.clave}>
                    <div className="task-info">
                      <h4>{t.nombre}</h4>
                      <span>
                        {responsable ? `Asignado a: ${t.nombreResponsable} (${t.nombreEspecialidadResponsable})` : 'Sin asignar'} · Vence: {formatearFecha(t.fechaLimite)}
                      </span>
                    </div>
                    <span className={CLASE_BADGE[estado] || 'badge-pending'}>{estado.toUpperCase()}</span>
                    {puedeGestionar && (
                      <span style={{ marginLeft: 8, whiteSpace: 'nowrap' }}>
                        <button type="button" className="sgsp-boton-link" title="Editar" onClick={() => abrirTarea(t)}>✎</button>{' '}
                        <button type="button" className="sgsp-boton-link" title="Eliminar" onClick={() => borrarTarea(t)}>🗑</button>
                      </span>
                    )}
                  </div>
                )
              })}
              {cronograma.length === 0 && <p style={{ color: '#94a3b8', fontSize: 13 }}>Este proyecto aún no tiene tareas.</p>}
            </div>
            <div className="task-progress-bottom">Progreso: <strong>{hechas}/{tareas.length} Tareas</strong></div>
          </div>
        </div>
      </div>

      <VentanaFormulario abierto={ventanaTarea} titulo={tareaEditando ? 'Editar tarea' : 'Agregar tarea'} alCerrar={() => setVentanaTarea(false)}>
        <form onSubmit={guardarTarea}>
          <div className="sgsp-form-grid">
            <Campo etiqueta="Nombre de la tarea" completo><input type="text" value={formularioTarea.nombre} onChange={cambiarTarea('nombre')} /></Campo>
            <Campo etiqueta="Descripción" completo><textarea placeholder="Escribe el detalle de la tarea aquí..." value={formularioTarea.descripcion} onChange={cambiarTarea('descripcion')}></textarea></Campo>
            <Campo etiqueta="Responsable (opcional)">
              <select value={formularioTarea.idResponsable} onChange={cambiarTarea('idResponsable')}>
                <option value="">Dejar por asignar</option>
                {personal.map((u) => <option key={u.id} value={u.id}>{u.nombre}</option>)}
              </select>
            </Campo>
            <Campo etiqueta="Fecha límite"><input type="date" value={formularioTarea.fechaLimite} onChange={cambiarTarea('fechaLimite')} /></Campo>
            <Campo etiqueta="Prioridad">
              <select value={formularioTarea.prioridad} onChange={cambiarTarea('prioridad')}>
                {PRIORIDADES.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </Campo>
            <Campo etiqueta="Estado">
              <select value={formularioTarea.idEstadoTarea} onChange={cambiarTarea('idEstadoTarea')}>
                {estadosTarea.map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}
              </select>
            </Campo>
          </div>
          <AccionesFormulario alCancelar={() => setVentanaTarea(false)} textoGuardar={tareaEditando ? 'Guardar cambios' : 'Guardar tarea'} />
        </form>
      </VentanaFormulario>

      <VentanaFormulario abierto={Boolean(tareaPorAsignar)} titulo="Asignar tarea a personal" alCerrar={() => setTareaPorAsignar(null)}>
        <form onSubmit={asignarTarea}>
          <div className="sgsp-form-grid">
            <Campo etiqueta="Tarea seleccionada" completo><input type="text" disabled value={tareaPorAsignar ? tareaPorAsignar.nombre : ''} /></Campo>
            <Campo etiqueta="Personal en obra" completo>
              <select value={idPersonaAsignar} onChange={(e) => setIdPersonaAsignar(e.target.value)}>
                <option value="">Seleccionar persona</option>
                {personal.map((u) => <option key={u.id} value={u.id}>{u.nombre}</option>)}
              </select>
            </Campo>
          </div>
          <AccionesFormulario alCancelar={() => setTareaPorAsignar(null)} textoGuardar="Asignar" />
        </form>
      </VentanaFormulario>

      {ventanaIncidencia && (
        <FormularioIncidencia incidencia={incidenciaEditando} idProyectoFijo={proyecto.id} alGuardar={guardarIncidencia} alCerrar={() => setVentanaIncidencia(false)} />
      )}
    </section>
  )
}
