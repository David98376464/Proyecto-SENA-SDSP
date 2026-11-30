import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { usarApp } from '../../Contexto/appContext'
import { usarEstilos, bloquePagina } from '../../Utilidades/usarEstilos'
import Encabezado from '../../Componentes/ui/encabezado'
import VentanaFormulario, { Campo, AccionesFormulario } from '../../Componentes/ui/modal'
import { formatearFecha, claseEstado, confirmar, contieneTexto } from '../../Utilidades/utilidades'
import { obtenerProyectos, crearProyecto, actualizarProyecto, eliminarProyecto } from '../../Servicios/servicioProyectos'
import { obtenerUsuariosPorRol } from '../../Servicios/servicioUsuarios'
import { obtenerClientes, crearCliente } from '../../Servicios/servicioClientes'
import { obtenerCatalogo } from '../../Servicios/servicioCatalogos'
import estilos from '../../assets/css/proyectos.css?inline'

const FORMULARIO_VACIO = { nombre: '', idSupervisor: '', idEstadoProyecto: '', idCliente: '', fechaInicio: '', fechaFin: '', descripcion: '' }
const CLIENTE_VACIO = { nombre: '', documento: '', contacto: '', correo: '', telefono: '' }

export default function ProyectoAdmin() {
  usarEstilos(bloquePagina('proyectos-admin', estilos))
  const navegar = useNavigate()
  const { refrescar } = usarApp()

  const [busqueda, setBusqueda] = useState('')
  const [filtroEstado, setFiltroEstado] = useState('all')
  const [modalAbierto, setModalAbierto] = useState(false)
  const [idEditando, setIdEditando] = useState(null)
  const [formulario, setFormulario] = useState(FORMULARIO_VACIO)
  const [clienteNuevoAbierto, setClienteNuevoAbierto] = useState(false)
  const [clienteNuevo, setClienteNuevo] = useState(CLIENTE_VACIO)

  const supervisores = obtenerUsuariosPorRol('Supervisor')
  const estadosProyecto = obtenerCatalogo('estadosProyecto')
  const clientes = obtenerClientes()

  const todos = obtenerProyectos()
  const proyectosVisibles = []
  for (let i = 0; i < todos.length; i++) {
    const p = todos[i]
    const texto = p.nombre + ' ' + p.descripcion + ' ' + p.nombreSupervisor + ' ' + p.nombreCliente
    if (contieneTexto(texto, busqueda) && (filtroEstado === 'all' || p.idEstadoProyecto === filtroEstado)) {
      proyectosVisibles.push(p)
    }
  }

  const cambiarCampo = (campo) => (e) => setFormulario({ ...formulario, [campo]: e.target.value })

  function abrirNuevo() {
    setIdEditando(null)
    setFormulario(FORMULARIO_VACIO)
    setClienteNuevoAbierto(false)
    setModalAbierto(true)
  }

  function abrirEdicion(proyecto) {
    setIdEditando(proyecto.id)
    setFormulario({
      nombre: proyecto.nombre,
      idSupervisor: proyecto.idSupervisor,
      idEstadoProyecto: proyecto.idEstadoProyecto,
      idCliente: proyecto.idCliente,
      fechaInicio: proyecto.fechaInicio,
      fechaFin: proyecto.fechaFin,
      descripcion: proyecto.descripcion,
    })
    setClienteNuevoAbierto(false)
    setModalAbierto(true)
  }

  function guardarClienteNuevo() {
    const resultado = crearCliente(clienteNuevo)
    if (!resultado.exito) {
      alert(resultado.mensaje)
      return
    }
    setFormulario({ ...formulario, idCliente: resultado.cliente.id })
    setClienteNuevo(CLIENTE_VACIO)
    setClienteNuevoAbierto(false)
    refrescar()
  }

  function guardarProyecto(evento) {
    evento.preventDefault()
    let resultado
    if (idEditando) {
      resultado = actualizarProyecto(idEditando, formulario)
    } else {
      resultado = crearProyecto(formulario)
    }
    if (!resultado.exito) {
      alert(resultado.mensaje)
      return
    }
    setModalAbierto(false)
    refrescar()
    alert(`El proyecto "${resultado.proyecto.nombre}" fue ${idEditando ? 'actualizado' : 'registrado'} correctamente.`)
  }

  function borrarProyecto(proyecto) {
    if (!confirmar(`¿Estás seguro de que deseas eliminar el proyecto "${proyecto.nombre}"?`)) return
    eliminarProyecto(proyecto.id)
    refrescar()
  }

  return (
    <main className="main-content">
      <Encabezado titulo="Proyectos" subtitulo="Gestiona y realiza seguimiento de los proyectos" />

      <section className="projects-toolbar">
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input type="text" placeholder="Buscar proyecto..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
        </div>
        <select value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value)}>
          <option value="all">Todos los estados</option>
          {estadosProyecto.map((e) => (
            <option key={e.id} value={e.id}>{e.nombre}</option>
          ))}
        </select>
        <button type="button" className="new-project-btn" onClick={abrirNuevo}>
          <span>+</span> Nuevo proyecto
        </button>
      </section>

      <section className="projects-panel">
        <div className="panel-header">
          <div>
            <h2>Lista de proyectos</h2>
            <p>Proyectos registrados en el sistema</p>
          </div>
          <span className="project-count">{proyectosVisibles.length === 1 ? '1 proyecto' : `${proyectosVisibles.length} proyectos`}</span>
        </div>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Proyecto</th><th>Supervisor</th><th>Cliente</th><th>Fecha de inicio</th><th>Fecha final</th><th>Estado</th><th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {proyectosVisibles.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div className="project-name" style={{ cursor: 'pointer' }} onClick={() => navegar(`/admin/proyectos/${p.id}`)}>
                      <div className="project-icon">P</div>
                      <div>
                        <strong>{p.nombre}</strong>
                        <span>{p.descripcion}</span>
                      </div>
                    </div>
                  </td>
                  <td>{p.nombreSupervisor}</td>
                  <td>{p.nombreCliente}</td>
                  <td>{formatearFecha(p.fechaInicio)}</td>
                  <td>{formatearFecha(p.fechaFin)}</td>
                  <td><span className={`status ${claseEstado(p.nombreEstado)}`}>{p.nombreEstado}</span></td>
                  <td>
                    <div className="action-buttons">
                      <button type="button" title="Ver" onClick={() => navegar(`/admin/proyectos/${p.id}`)}>👁</button>
                      <button type="button" title="Editar" onClick={() => abrirEdicion(p)}>✎</button>
                      <button type="button" title="Eliminar" onClick={() => borrarProyecto(p)}>🗑</button>
                    </div>
                  </td>
                </tr>
              ))}
              {proyectosVisibles.length === 0 && (
                <tr><td colSpan="7" className="sgsp-vacio">No se encontraron proyectos.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <VentanaFormulario abierto={modalAbierto} titulo={idEditando ? 'Editar proyecto' : 'Nuevo proyecto'} alCerrar={() => setModalAbierto(false)}>
        <form onSubmit={guardarProyecto}>
          <div className="sgsp-form-grid">
            <Campo etiqueta="Nombre del proyecto" completo>
              <input type="text" placeholder="Ej. Construcción sede principal" value={formulario.nombre} onChange={cambiarCampo('nombre')} />
            </Campo>
            <Campo etiqueta="Supervisor">
              <select value={formulario.idSupervisor} onChange={cambiarCampo('idSupervisor')}>
                <option value="">Seleccionar supervisor</option>
                {supervisores.map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}
              </select>
            </Campo>
            <Campo etiqueta="Estado">
              <select value={formulario.idEstadoProyecto} onChange={cambiarCampo('idEstadoProyecto')}>
                <option value="">Seleccionar estado</option>
                {estadosProyecto.map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}
              </select>
            </Campo>

            <Campo etiqueta="Cliente" completo>
              <div className="sgsp-fila-cliente">
                <select value={formulario.idCliente} onChange={cambiarCampo('idCliente')}>
                  <option value="">Seleccionar cliente</option>
                  {clientes.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                </select>
                <button type="button" className="sgsp-cancel-btn" onClick={() => setClienteNuevoAbierto(!clienteNuevoAbierto)}>
                  {clienteNuevoAbierto ? 'Cancelar' : '+ Nuevo cliente'}
                </button>
              </div>
            </Campo>
            {clienteNuevoAbierto && (
              <>
                <Campo etiqueta="Nombre del cliente"><input type="text" value={clienteNuevo.nombre} onChange={(e) => setClienteNuevo({ ...clienteNuevo, nombre: e.target.value })} /></Campo>
                <Campo etiqueta="NIT / Documento"><input type="text" value={clienteNuevo.documento} onChange={(e) => setClienteNuevo({ ...clienteNuevo, documento: e.target.value })} /></Campo>
                <Campo etiqueta="Contacto"><input type="text" value={clienteNuevo.contacto} onChange={(e) => setClienteNuevo({ ...clienteNuevo, contacto: e.target.value })} /></Campo>
                <Campo etiqueta="Correo"><input type="email" value={clienteNuevo.correo} onChange={(e) => setClienteNuevo({ ...clienteNuevo, correo: e.target.value })} /></Campo>
                <Campo etiqueta="" completo>
                  <button type="button" className="sgsp-save-btn" onClick={guardarClienteNuevo}>Guardar cliente</button>
                </Campo>
              </>
            )}

            <Campo etiqueta="Fecha de inicio"><input type="date" value={formulario.fechaInicio} onChange={cambiarCampo('fechaInicio')} /></Campo>
            <Campo etiqueta="Fecha final"><input type="date" value={formulario.fechaFin} onChange={cambiarCampo('fechaFin')} /></Campo>
            <Campo etiqueta="Descripción" completo>
              <textarea placeholder="Describe brevemente el proyecto..." value={formulario.descripcion} onChange={cambiarCampo('descripcion')}></textarea>
            </Campo>
          </div>
          <AccionesFormulario alCancelar={() => setModalAbierto(false)} textoGuardar={idEditando ? 'Guardar cambios' : 'Guardar proyecto'} />
        </form>
      </VentanaFormulario>
    </main>
  )
}
