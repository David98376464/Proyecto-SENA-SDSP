import { useState } from 'react'
import { usarApp } from '../../Contexto/appContext'
import { usarEstilos, bloquePagina } from '../../Utilidades/usarEstilos'
import Encabezado from '../../Componentes/ui/encabezado'
import FormularioIncidencia from './formularioIncidencia'
import { tienePermiso } from '../../Permisos/permisos'
import { formatearFecha, confirmar, contieneTexto, PRIORIDADES, ESTADOS_INCIDENCIA } from '../../Utilidades/utilidades'
import { obtenerProyectosVisibles, obtenerIdsProyectosVisibles } from '../../Servicios/servicioProyectos'
import { obtenerIncidenciasDeProyectos, crearIncidencia, actualizarIncidencia, eliminarIncidencia, contarIncidencias } from '../../Servicios/servicioIncidencias'
import estilosAdmin from '../../assets/css/incidencias.css?inline'
import estilosSupervisor from '../../assets/css/incidencias-supervisor.css?inline'

const CLASE_PRIORIDAD = { Alta: 'priority-high', Media: 'priority-medium', Baja: 'priority-low' }
const CLASE_ESTADO = { Pendiente: 'status-pending', 'En revisión': 'status-review', Resuelta: 'status-resolved' }

export default function Incidencias() {
  const { sesion, usuarioActual, refrescar } = usarApp()
  const rol = sesion.rol
  usarEstilos(bloquePagina(`incidencias-${rol}`, rol === 'Administrador' ? estilosAdmin : estilosSupervisor))

  const [busqueda, setBusqueda] = useState('')
  const [filtroEstado, setFiltroEstado] = useState('all')
  const [filtroPrioridad, setFiltroPrioridad] = useState('all')
  const [filtroProyecto, setFiltroProyecto] = useState('all')
  const [modalAbierto, setModalAbierto] = useState(false)
  const [incidenciaEditando, setIncidenciaEditando] = useState(null)

  const proyectosVisibles = obtenerProyectosVisibles(rol, usuarioActual.id)
  const idsProyectos = obtenerIdsProyectosVisibles(rol, usuarioActual.id)
  const todas = obtenerIncidenciasDeProyectos(idsProyectos)

  const incidencias = []
  for (let n = 0; n < todas.length; n++) {
    const i = todas[n]
    const texto = i.titulo + ' ' + i.categoria + ' ' + i.nombreProyecto + ' ' + i.nombreReportante
    if (
      (filtroProyecto === 'all' || i.idProyecto === filtroProyecto) &&
      contieneTexto(texto, busqueda) &&
      (filtroEstado === 'all' || i.estado === filtroEstado) &&
      (filtroPrioridad === 'all' || i.prioridad === filtroPrioridad)
    ) {
      incidencias.push(i)
    }
  }

  function abrirNueva() {
    setIncidenciaEditando(null)
    setModalAbierto(true)
  }

  function abrirEdicion(i) {
    setIncidenciaEditando(i)
    setModalAbierto(true)
  }

  function guardar(registro) {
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
    setModalAbierto(false)
    refrescar()
  }

  function borrar(i) {
    if (confirmar(`¿Eliminar la incidencia "${i.titulo}"?`)) {
      eliminarIncidencia(i.idProyecto, i.numero)
      refrescar()
    }
  }

  const puedeCrear = tienePermiso(rol, 'incidencia', 'crear')
  const puedeEditar = tienePermiso(rol, 'incidencia', 'editar')
  const puedeEliminar = tienePermiso(rol, 'incidencia', 'eliminar')

  return (
    <main className="main-content">
      <Encabezado titulo="Incidencias" subtitulo="Seguimiento de novedades y problemas reportados en los proyectos" />

      <section className="incidents-toolbar">
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input type="text" placeholder="Buscar incidencia..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
        </div>
        <select value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value)}>
          <option value="all">Todos los estados</option>
          {ESTADOS_INCIDENCIA.map((e) => <option key={e} value={e}>{e}</option>)}
        </select>
        <select value={filtroPrioridad} onChange={(e) => setFiltroPrioridad(e.target.value)}>
          <option value="all">Todas las prioridades</option>
          {PRIORIDADES.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
        <select value={filtroProyecto} onChange={(e) => setFiltroProyecto(e.target.value)}>
          <option value="all">Todos los proyectos</option>
          {proyectosVisibles.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
        </select>
        {puedeCrear && <button className="btn-primary" onClick={abrirNueva}>+ Registrar incidencia</button>}
      </section>

      <section className="incidents-panel">
        <div className="panel-header">
          <div>
            <h2>Incidencias de proyectos</h2>
            <p>Seguimiento de novedades y problemas reportados</p>
          </div>
          <span className="incident-count">{incidencias.length === 1 ? '1 incidencia' : `${incidencias.length} incidencias`}</span>
        </div>

        <div className="incident-summary">
          <div className="summary-card"><span>Pendientes</span><strong>{contarIncidencias(incidencias, 'abiertas')}</strong></div>
          <div className="summary-card warning"><span>Alta prioridad</span><strong>{contarIncidencias(incidencias, 'todas', 'Alta')}</strong></div>
          <div className="summary-card success"><span>Resueltas</span><strong>{contarIncidencias(incidencias, 'Resuelta')}</strong></div>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr><th>ID</th><th>Incidencia</th><th>Proyecto</th><th>Reportado por</th><th>Fecha</th><th>Prioridad</th><th>Estado</th><th>Acciones</th></tr>
            </thead>
            <tbody>
              {incidencias.map((i) => (
                <tr key={i.clave}>
                  <td><span className="incident-id-badge">{i.codigo}</span></td>
                  <td>
                    <div className="incident-name">
                      <div className="incident-icon">⚠</div>
                      <div><strong>{i.titulo}</strong><span>{i.categoria}</span></div>
                    </div>
                  </td>
                  <td>{i.nombreProyecto}</td>
                  <td>{i.nombreReportante}</td>
                  <td>{formatearFecha(i.fecha)}</td>
                  <td><span className={`priority ${CLASE_PRIORIDAD[i.prioridad]}`}>{i.prioridad}</span></td>
                  <td><span className={`status ${CLASE_ESTADO[i.estado]}`}>{i.estado}</span></td>
                  <td>
                    <div className="action-buttons">
                      {puedeEditar && <button className="action-button" title="Editar incidencia" onClick={() => abrirEdicion(i)}>✎</button>}
                      {puedeEliminar && <button className="action-button" title="Eliminar incidencia" onClick={() => borrar(i)}>🗑</button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {incidencias.length === 0 && (
            <div className="empty-state">
              <span>🔎</span>
              <strong>No se encontraron incidencias</strong>
              <p>Prueba con otro término o cambia los filtros.</p>
            </div>
          )}
        </div>
      </section>

      {modalAbierto && (
        <FormularioIncidencia incidencia={incidenciaEditando} proyectos={proyectosVisibles} alGuardar={guardar} alCerrar={() => setModalAbierto(false)} />
      )}
    </main>
  )
}
