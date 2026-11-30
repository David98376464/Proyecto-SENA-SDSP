import { useState } from 'react'
import { usarApp } from '../../Contexto/appContext'
import { usarEstilos, bloquePagina } from '../../Utilidades/usarEstilos'
import Encabezado from '../../Componentes/ui/encabezado'
import { VentanaSimple, FilaDetalle, Campo, AccionesFormulario } from '../../Componentes/ui/modal'
import { formatearFecha, claseEstado, contieneTexto, PRIORIDADES } from '../../Utilidades/utilidades'
import { obtenerIdsProyectosVisibles } from '../../Servicios/servicioProyectos'
import { obtenerTareasDeProyectos, actualizarTarea } from '../../Servicios/servicioTareas'
import { obtenerCatalogo } from '../../Servicios/servicioCatalogos'
import estilos from '../../assets/css/tareas-supervisor.css?inline'

const CLASE_PRIORIDAD = { Alta: 'high', Media: 'medium', Baja: 'low' }

export default function TareaSupervisor() {
  usarEstilos(bloquePagina('tareas-supervisor', estilos))
  const { usuarioActual, refrescar } = usarApp()

  const [busqueda, setBusqueda] = useState('')
  const [filtroEstado, setFiltroEstado] = useState('all')
  const [filtroPrioridad, setFiltroPrioridad] = useState('all')
  const [ventana, setVentana] = useState(null)
  const [cambios, setCambios] = useState({})

  const estadosTarea = obtenerCatalogo('estadosTarea')
  const idsMisProyectos = obtenerIdsProyectosVisibles('Supervisor', usuarioActual.id)
  const todas = obtenerTareasDeProyectos(idsMisProyectos)

  const tareas = []
  for (let i = 0; i < todas.length; i++) {
    const t = todas[i]
    const texto = t.nombre + ' ' + t.nombreProyecto + ' ' + t.nombreResponsable
    if (
      contieneTexto(texto, busqueda) &&
      (filtroEstado === 'all' || t.idEstadoTarea === filtroEstado) &&
      (filtroPrioridad === 'all' || t.prioridad === filtroPrioridad)
    ) {
      tareas.push(t)
    }
  }

  function abrir(modo, tarea) {
    setCambios({ idEstadoTarea: tarea.idEstadoTarea, prioridad: tarea.prioridad, fechaLimite: tarea.fechaLimite })
    setVentana({ modo: modo, tarea: tarea })
  }

  function guardarCambios(evento) {
    evento.preventDefault()
    const resultado = actualizarTarea(ventana.tarea.idProyecto, ventana.tarea.numero, cambios)
    if (!resultado.exito) {
      alert(resultado.mensaje)
      return
    }
    setVentana(null)
    refrescar()
  }

  return (
    <main className="main-content">
      <Encabezado titulo="Tareas" subtitulo="Supervisa y realiza seguimiento de las tareas de tus proyectos" />

      <section className="tasks-toolbar">
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input type="text" placeholder="Buscar tarea..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
        </div>
        <select value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value)}>
          <option value="all">Todos los estados</option>
          {estadosTarea.map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}
        </select>
        <select value={filtroPrioridad} onChange={(e) => setFiltroPrioridad(e.target.value)}>
          <option value="all">Todas las prioridades</option>
          {PRIORIDADES.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
      </section>

      <section className="tasks-panel">
        <div className="panel-header">
          <div>
            <h2>Tareas de proyectos</h2>
            <p>Seguimiento de las tareas asignadas</p>
          </div>
          <span className="task-count">{tareas.length === 1 ? '1 tarea' : `${tareas.length} tareas`}</span>
        </div>
        <div className="table-container">
          <table>
            <thead>
              <tr><th>Tarea</th><th>Proyecto</th><th>Responsable</th><th>Fecha límite</th><th>Prioridad</th><th>Estado</th><th>Acciones</th></tr>
            </thead>
            <tbody>
              {tareas.map((t) => {
                const estado = t.nombreEstado
                return (
                  <tr key={t.clave}>
                    <td>
                      <div className="task-name">
                        <div className="task-icon">{t.nombre[0]}</div>
                        <div><strong>{t.nombre}</strong><span>{t.descripcion}</span></div>
                      </div>
                    </td>
                    <td>{t.nombreProyecto}</td>
                    <td>{t.nombreResponsable}</td>
                    <td>{formatearFecha(t.fechaLimite)}</td>
                    <td><span className={`priority ${CLASE_PRIORIDAD[t.prioridad]}`}>{t.prioridad}</span></td>
                    <td><span className={`status ${claseEstado(estado)}`}>{estado}</span></td>
                    <td>
                      <div className="action-buttons">
                        <button type="button" title="Ver" onClick={() => abrir('ver', t)}>👁</button>
                        <button type="button" title="Actualizar" onClick={() => abrir('actualizar', t)}>✎</button>
                      </div>
                    </td>
                  </tr>
                )
              })}
              {tareas.length === 0 && <tr><td colSpan="7" className="sgsp-vacio">No hay tareas para mostrar.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      {ventana && (
        <VentanaSimple titulo={ventana.modo === 'ver' ? 'Detalle de la tarea' : 'Actualizar tarea'} alCerrar={() => setVentana(null)}>
          <FilaDetalle etiqueta="Tarea" valor={ventana.tarea.nombre} />
          <FilaDetalle etiqueta="Descripción" valor={ventana.tarea.descripcion} />
          <FilaDetalle etiqueta="Proyecto" valor={ventana.tarea.nombreProyecto} />
          <FilaDetalle etiqueta="Responsable" valor={ventana.tarea.nombreResponsable} />
          {ventana.modo === 'ver' ? (
            <>
              <FilaDetalle etiqueta="Fecha límite" valor={formatearFecha(ventana.tarea.fechaLimite)} />
              <FilaDetalle etiqueta="Prioridad" valor={ventana.tarea.prioridad} />
              <FilaDetalle etiqueta="Estado" valor={ventana.tarea.nombreEstado} />
            </>
          ) : (
            <form onSubmit={guardarCambios}>
              <div className="sgsp-form-grid" style={{ marginTop: 14 }}>
                <Campo etiqueta="Estado">
                  <select value={cambios.idEstadoTarea} onChange={(e) => setCambios({ ...cambios, idEstadoTarea: e.target.value })}>
                    {estadosTarea.map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}
                  </select>
                </Campo>
                <Campo etiqueta="Prioridad">
                  <select value={cambios.prioridad} onChange={(e) => setCambios({ ...cambios, prioridad: e.target.value })}>
                    {PRIORIDADES.map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                </Campo>
                <Campo etiqueta="Fecha límite" completo>
                  <input type="date" value={cambios.fechaLimite} onChange={(e) => setCambios({ ...cambios, fechaLimite: e.target.value })} />
                </Campo>
              </div>
              <AccionesFormulario alCancelar={() => setVentana(null)} textoGuardar="Guardar cambios" />
            </form>
          )}
        </VentanaSimple>
      )}
    </main>
  )
}
