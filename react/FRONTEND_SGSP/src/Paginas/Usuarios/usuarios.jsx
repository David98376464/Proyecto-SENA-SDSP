import { useState } from 'react'
import { usarApp } from '../../Contexto/appContext'
import { usarEstilos, bloquePagina } from '../../Utilidades/usarEstilos'
import Encabezado from '../../Componentes/ui/encabezado'
import VentanaFormulario, { Campo, AccionesFormulario, DetalleGrid } from '../../Componentes/ui/modal'
import { obtenerIniciales, confirmar, contieneTexto } from '../../Utilidades/utilidades'
import { obtenerUsuarios, crearUsuario, actualizarUsuario, eliminarUsuario } from '../../Servicios/servicioUsuarios'
import { obtenerProyectos } from '../../Servicios/servicioProyectos'
import { obtenerCatalogo } from '../../Servicios/servicioCatalogos'
import estilos from '../../assets/css/empleados.css?inline'

const FORMULARIO_VACIO = { nombre: '', documento: '', telefono: '', correo: '', idRol: '', idEspecialidad: '', idEstadoUsuario: '', idProyecto: '', clave: '' }

export default function Usuario() {
  usarEstilos(bloquePagina('usuarios', estilos))
  const { usuarioActual, refrescar } = usarApp()

  const [busqueda, setBusqueda] = useState('')
  const [filtroEstado, setFiltroEstado] = useState('all')
  const [modal, setModal] = useState(null)
  const [usuarioSeleccionado, setUsuarioSeleccionado] = useState(null)
  const [formulario, setFormulario] = useState(FORMULARIO_VACIO)

  const estadosUsuario = obtenerCatalogo('estadosUsuario')
  const roles = obtenerCatalogo('roles')
  const especialidades = obtenerCatalogo('especialidades')
  const proyectos = obtenerProyectos()

  const todos = obtenerUsuarios()
  const usuarios = []
  for (let i = 0; i < todos.length; i++) {
    const u = todos[i]
    if (contieneTexto(u.nombre + ' ' + u.correo + ' ' + u.documento, busqueda) && (filtroEstado === 'all' || u.idEstadoUsuario === filtroEstado)) {
      usuarios.push(u)
    }
  }

  const cambiar = (campo) => (e) => setFormulario({ ...formulario, [campo]: e.target.value })

  function abrir(modo, usuario) {
    if (usuario) {
      setUsuarioSeleccionado(usuario)
      setFormulario({
        nombre: usuario.nombre,
        documento: usuario.documento,
        telefono: usuario.telefono,
        correo: usuario.correo,
        idRol: usuario.idRol,
        idEspecialidad: usuario.idEspecialidad ? usuario.idEspecialidad : '',
        idEstadoUsuario: usuario.idEstadoUsuario,
        idProyecto: '',
        clave: '',
      })
    } else {
      setUsuarioSeleccionado(null)
      setFormulario(FORMULARIO_VACIO)
    }
    setModal(modo)
  }

  function guardar(evento) {
    evento.preventDefault()
    let resultado
    if (modal === 'editar') {
      resultado = actualizarUsuario(usuarioSeleccionado.id, formulario)
    } else {
      resultado = crearUsuario(formulario)
    }
    if (!resultado.exito) {
      alert(resultado.mensaje)
      return
    }
    setModal(null)
    refrescar()
  }

  function borrar(usuario) {
    if (!confirmar(`¿Estás seguro de que deseas eliminar a "${usuario.nombre}"?`)) return
    const resultado = eliminarUsuario(usuario.id, usuarioActual.id)
    if (!resultado.exito) {
      alert(resultado.mensaje)
      return
    }
    refrescar()
  }

  const usuarioVer = modal === 'ver' ? usuarioSeleccionado : null

  return (
    <main className="main-content">
      <Encabezado titulo="Empleados" subtitulo="Gestiona los usuarios del sistema" />

      <div className="employees-content">
        <div className="employees-toolbar">
          <div className="employee-search">
            <span>🔎</span>
            <input type="text" placeholder="Buscar empleado..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
          </div>
          <select value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value)}>
            <option value="all">Todos los estados</option>
            {estadosUsuario.map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}
          </select>
          <button type="button" className="new-employee-btn" onClick={() => abrir('nuevo')}>➕ Nuevo empleado</button>
        </div>

        <div className="employees-card">
          <div className="employees-card-header">
            <div>
              <h2>Lista de empleados</h2>
              <p>{usuarios.length === 1 ? '1 empleado' : `${usuarios.length} empleados`}</p>
            </div>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr><th>Empleado</th><th>Documento</th><th>Especialidad</th><th>Correo</th><th>Proyecto</th><th>Estado</th><th>Acciones</th></tr>
              </thead>
              <tbody>
                {usuarios.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <div className="employee-info">
                        <div className="employee-avatar">{obtenerIniciales(u.nombre)}</div>
                        <div><strong>{u.nombre}</strong><span>{u.telefono}</span></div>
                      </div>
                    </td>
                    <td>{u.documento}</td>
                    <td>{u.nombreEspecialidad} · {u.nombreRol}</td>
                    <td>{u.correo}</td>
                    <td>{u.nombresProyectos}</td>
                    <td><span className={`employee-status ${u.esActivo ? 'active' : 'inactive'}`}>{u.nombreEstado}</span></td>
                    <td>
                      <div className="employee-actions">
                        <button type="button" title="Ver" onClick={() => abrir('ver', u)}>👁</button>
                        <button type="button" title="Editar" onClick={() => abrir('editar', u)}>✎</button>
                        <button type="button" title="Eliminar" onClick={() => borrar(u)}>🗑</button>
                      </div>
                    </td>
                  </tr>
                ))}
                {usuarios.length === 0 && <tr><td colSpan="7" className="sgsp-vacio">No se encontraron empleados.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <VentanaFormulario abierto={Boolean(modal)} titulo={modal === 'nuevo' ? 'Nuevo empleado' : modal === 'editar' ? 'Editar empleado' : 'Información del empleado'} alCerrar={() => setModal(null)}>
        {usuarioVer ? (
          <>
            <DetalleGrid datos={[
              ['Nombre', usuarioVer.nombre],
              ['Estado', usuarioVer.nombreEstado],
              ['Teléfono', usuarioVer.telefono],
              ['Documento', usuarioVer.documento],
              ['Rol', usuarioVer.nombreRol],
              ['Especialidad', usuarioVer.nombreEspecialidad],
              ['Correo', usuarioVer.correo],
              ['Proyecto', usuarioVer.nombresProyectos],
            ]} />
            <AccionesFormulario alCancelar={() => setModal(null)} textoCancelar="Cerrar" textoGuardar={null} />
          </>
        ) : (
          <form onSubmit={guardar}>
            <div className="sgsp-form-grid">
              <Campo etiqueta="Nombre completo"><input type="text" value={formulario.nombre} onChange={cambiar('nombre')} /></Campo>
              <Campo etiqueta="Documento"><input type="text" value={formulario.documento} onChange={cambiar('documento')} /></Campo>
              <Campo etiqueta="Teléfono"><input type="text" value={formulario.telefono} onChange={cambiar('telefono')} /></Campo>
              <Campo etiqueta="Correo"><input type="email" value={formulario.correo} onChange={cambiar('correo')} /></Campo>
              <Campo etiqueta="Rol">
                <select value={formulario.idRol} onChange={cambiar('idRol')}>
                  <option value="">Seleccionar rol</option>
                  {roles.map((r) => <option key={r.id} value={r.id}>{r.nombre}</option>)}
                </select>
              </Campo>
              <Campo etiqueta="Especialidad">
                <select value={formulario.idEspecialidad} onChange={cambiar('idEspecialidad')}>
                  <option value="">Seleccionar especialidad</option>
                  {especialidades.map((r) => <option key={r.id} value={r.id}>{r.nombre}</option>)}
                </select>
              </Campo>
              <Campo etiqueta="Estado">
                <select value={formulario.idEstadoUsuario} onChange={cambiar('idEstadoUsuario')}>
                  <option value="">Seleccionar estado</option>
                  {estadosUsuario.map((r) => <option key={r.id} value={r.id}>{r.nombre}</option>)}
                </select>
              </Campo>
              <Campo etiqueta="Proyecto asignado">
                <select value={formulario.idProyecto} onChange={cambiar('idProyecto')}>
                  <option value="">Seleccionar proyecto</option>
                  {proyectos.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
                </select>
              </Campo>
              <Campo etiqueta={modal === 'nuevo' ? 'Contraseña de acceso' : 'Nueva contraseña (opcional)'} completo>
                <input type="password" autoComplete="new-password" value={formulario.clave} onChange={cambiar('clave')} />
              </Campo>
            </div>
            <AccionesFormulario alCancelar={() => setModal(null)} textoGuardar="Guardar" />
          </form>
        )}
      </VentanaFormulario>
    </main>
  )
}
