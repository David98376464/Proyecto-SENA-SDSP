import { useState } from 'react'
import { usarApp } from '../../Contexto/appContext'
import { usarEstilos, bloquePagina } from '../../Utilidades/usarEstilos'
import Encabezado from '../../Componentes/ui/encabezado'
import VentanaFormulario, { Campo, AccionesFormulario } from '../../Componentes/ui/modal'
import { formatearFecha, confirmar, contieneTexto, PRIORIDADES } from '../../Utilidades/utilidades'
import { obtenerTareas, crearTarea, actualizarTarea, eliminarTarea } from '../../Servicios/servicioTareas'
import { obtenerProyectos } from '../../Servicios/servicioProyectos'
import { obtenerUsuariosSinAdministrador } from '../../Servicios/servicioUsuarios'
import { obtenerCatalogo } from '../../Servicios/servicioCatalogos'
import estilos from '../../assets/css/tareas.css?inline'

const FORMULARIO_VACIO = { nombre: '', descripcion: '', idProyecto: '', idResponsable: '', fechaLimite: '', prioridad: 'Media', idEstadoTarea: '' }
const CLASE_PRIORIDAD = { Alta: 'high', Media: 'medium', Baja: 'low' }
const CLASE_ESTADO = { Pendiente: 'pending', 'En progreso': 'progress', Completada: 'completed' }

export default function TareaAdmin() {
  usarEstilos(bloquePagina('tareas-admin', estilos))
  const { refrescar } = usarApp()

  const [busqueda, setBusqueda] = useState('')
  const [filtroEstado, setFiltroEstado] = useState('all')
  const [filtroProyecto, setFiltroProyecto] = useState('all')
  const [modal, setModal] = useState(null)
  const [tareaActual, setTareaActual] = useState(null)
  const [formulario, setFormulario] = useState(FORMULARIO_VACIO)

  const estadosTarea = obtenerCatalogo('estadosTarea')
  const proyectos = obtenerProyectos()
  const responsables = obtenerUsuariosSinAdministrador()

  const todas = obtenerTareas()
  const tareasVisibles = []
  for (let i = 0; i < todas.length; i++) {
    const t = todas[i]
    const texto = t.nombre + ' ' + t.descripcion + ' ' + t.nombreProyecto + ' ' + t.nombreResponsable
    if (
      contieneTexto(texto, busqueda) &&
      (filtroEstado === 'all' || t.idEstadoTarea === filtroEstado) &&
      (filtroProyecto === 'all' || t.idProyecto === filtroProyecto)
    ) {
      tareasVisibles.push(t)
    }
  }

  const cambiar = (campo) => (e) => setFormulario({ ...formulario, [campo]: e.target.value })

  function abrir(modo, tarea) {
    if (tarea) {
      setTareaActual(tarea)
      setFormulario({
        nombre: tarea.nombre,
        descripcion: tarea.descripcion,
        idProyecto: tarea.idProyecto,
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
      setTareaActual(null)
      setFormulario({ ...FORMULARIO_VACIO, idEstadoTarea: primerEstado })
    }
    setModal(modo)
  }

  function guardar(evento) {
    evento.preventDefault()
    if (!formulario.nombre.trim() || !formulario.idProyecto || !formulario.idResponsable || !formulario.fechaLimite) {
      alert('Por favor, completa todos los campos obligatorios.')
      return
    }
    let resultado
    if (modal === 'editar') {
      resultado = actualizarTarea(tareaActual.idProyecto, tareaActual.numero, formulario)
    } else {
      resultado = crearTarea(formulario)
    }
    if (!resultado.exito) {
      alert(resultado.mensaje)
      return
    }
    setModal(null)
    refrescar()
  }

  function borrar(tarea) {
    if (confirmar(`¿Estás seguro de que deseas eliminar la tarea "${tarea.nombre}"?`)) {
      eliminarTarea(tarea.idProyecto, tarea.numero)
      refrescar()
    }
  }

  const soloLectura = modal === 'ver'

  return (
    <section className="main-content">
      <Encabezado titulo="Tareas" subtitulo="Gestiona y realiza seguimiento a las tareas de los proyectos" />

      <div className="tasks-content">
        <div className="tasks-toolbar">
          <div className="task-search">
            <span>🔎</span>
            <input type="text" placeholder="Buscar tarea..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
          </div>
          <select value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value)}>
            <option value="all">Todos los estados</option>
            {estadosTarea.map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}
          </select>
          <select value={filtroProyecto} onChange={(e) => setFiltroProyecto(e.target.value)}>
            <option value="all">Todos los proyectos</option>
            {proyectos.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
          </select>
          <button type="button" className="new-task-btn" onClick={() => abrir('nueva')}>➕ Nueva tarea</button>
        </div>

        <div className="tasks-card">
          <div className="tasks-card-header">
            <div>
              <h2>Lista de tareas</h2>
              <p>{tareasVisibles.length === 1 ? '1 tarea' : `${tareasVisibles.length} tareas`}</p>
            </div>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr><th>Tarea</th><th>Proyecto</th><th>Responsable</th><th>Fecha límite</th><th>Prioridad</th><th>Estado</th><th>Acciones</th></tr>
              </thead>
              <tbody>
                {tareasVisibles.map((t) => {
                  const estado = t.nombreEstado
                  return (
                    <tr key={t.clave}>
                      <td>
                        <div className="task-info">
                          <div className="task-icon">{t.icono}</div>
                          <div>
                            <strong>{t.nombre}</strong>
                            <span>{t.descripcion}</span>
                          </div>
                        </div>
                      </td>
                      <td>{t.nombreProyecto}</td>
                      <td>{t.nombreResponsable}</td>
                      <td>{formatearFecha(t.fechaLimite)}</td>
                      <td><span className={`task-priority ${CLASE_PRIORIDAD[t.prioridad]}`}>{t.prioridad}</span></td>
                      <td><span className={`task-status ${CLASE_ESTADO[estado] || 'pending'}`}>{estado}</span></td>
                      <td>
                        <div className="task-actions">
                          <button type="button" title="Ver" onClick={() => abrir('ver', t)}>👁</button>
                          <button type="button" title="Editar" onClick={() => abrir('editar', t)}>✎</button>
                          <button type="button" title="Eliminar" onClick={() => borrar(t)}>🗑</button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
                {tareasVisibles.length === 0 && <tr><td colSpan="7" className="sgsp-vacio">No se encontraron tareas.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <VentanaFormulario abierto={Boolean(modal)} titulo={modal === 'nueva' ? 'Nueva tarea' : modal === 'editar' ? 'Editar tarea' : 'Detalle de la tarea'} alCerrar={() => setModal(null)}>
        <form onSubmit={guardar}>
          <fieldset disabled={soloLectura} style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
            <div className="sgsp-form-grid">
              <Campo etiqueta="Nombre de la tarea" completo><input type="text" placeholder="Nombre de la tarea" value={formulario.nombre} onChange={cambiar('nombre')} /></Campo>
              <Campo etiqueta="Descripción" completo><textarea placeholder="Descripción de la tarea" value={formulario.descripcion} onChange={cambiar('descripcion')}></textarea></Campo>
              <Campo etiqueta="Proyecto">
                <select value={formulario.idProyecto} onChange={cambiar('idProyecto')}>
                  <option value="">Selecciona un proyecto</option>
                  {proyectos.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
                </select>
              </Campo>
              <Campo etiqueta="Responsable">
                <select value={formulario.idResponsable} onChange={cambiar('idResponsable')}>
                  <option value="">Selecciona un responsable</option>
                  {responsables.map((u) => <option key={u.id} value={u.id}>{u.nombre}</option>)}
                </select>
              </Campo>
              <Campo etiqueta="Fecha límite"><input type="date" value={formulario.fechaLimite} onChange={cambiar('fechaLimite')} /></Campo>
              <Campo etiqueta="Prioridad">
                <select value={formulario.prioridad} onChange={cambiar('prioridad')}>
                  {PRIORIDADES.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </Campo>
              <Campo etiqueta="Estado">
                <select value={formulario.idEstadoTarea} onChange={cambiar('idEstadoTarea')}>
                  {estadosTarea.map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}
                </select>
              </Campo>
            </div>
          </fieldset>
          <AccionesFormulario alCancelar={() => setModal(null)} textoCancelar={soloLectura ? 'Cerrar' : 'Cancelar'} textoGuardar={soloLectura ? null : modal === 'editar' ? 'Guardar cambios' : 'Guardar tarea'} />
        </form>
      </VentanaFormulario>
    </section>
  )
}
