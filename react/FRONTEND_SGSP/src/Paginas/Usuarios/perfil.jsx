import { useState } from 'react'
import { usarApp } from '../../Contexto/appContext'
import { usarEstilos, bloquePagina } from '../../Utilidades/usarEstilos'
import Encabezado from '../../Componentes/ui/encabezado'
import { VentanaSimple, Campo, AccionesFormulario } from '../../Componentes/ui/modal'
import { obtenerIniciales } from '../../Utilidades/utilidades'
import { actualizarPerfil } from '../../Servicios/servicioUsuarios'
import { cambiarClave as cambiarClaveServicio } from '../../Servicios/servicioAuth'
import estilos from '../../assets/css/perfil-empleado.css?inline'

export default function Perfil() {
  usarEstilos(bloquePagina('perfil-empleado', estilos))
  const { usuarioActual, refrescar } = usarApp()
  const [editando, setEditando] = useState(false)
  const [formulario, setFormulario] = useState({ nombre: usuarioActual.nombre, telefono: usuarioActual.telefono, correo: usuarioActual.correo })
  const [ventanaClave, setVentanaClave] = useState(false)
  const [clave, setClave] = useState({ actual: '', nueva: '', confirmar: '' })

  function guardar(evento) {
    evento.preventDefault()
    const resultado = actualizarPerfil(usuarioActual.id, formulario)
    if (!resultado.exito) {
      alert(resultado.mensaje)
      return
    }
    setEditando(false)
    refrescar()
  }

  function cambiarClave(evento) {
    evento.preventDefault()
    if (!clave.nueva || clave.nueva !== clave.confirmar) {
      alert('La nueva contraseña no puede estar vacía y debe coincidir con la confirmación.')
      return
    }
    if (!cambiarClaveServicio(usuarioActual.id, clave.actual, clave.nueva)) {
      alert('La contraseña actual no es correcta.')
      return
    }
    setVentanaClave(false)
    setClave({ actual: '', nueva: '', confirmar: '' })
    alert('Contraseña actualizada correctamente.')
  }

  return (
    <main className="main-content">
      <Encabezado titulo="Mi perfil" subtitulo="Consulta y actualiza tu información personal." />

      <section className="profile-layout">
        <div className="profile-card">
          <div className="profile-cover"></div>
          <div className="profile-main">
            <div className="profile-avatar">{obtenerIniciales(usuarioActual.nombre)}</div>
            <div className="profile-name">
              <h2>{usuarioActual.nombre}</h2>
              <span>{usuarioActual.nombreEspecialidad}</span>
            </div>
          </div>
          <div className="profile-actions">
            <button className="btn-primary" onClick={() => setEditando(!editando)}>{editando ? 'Cancelar edición' : 'Editar perfil'}</button>
            <button className="btn-secondary" onClick={() => setVentanaClave(true)}>Cambiar contraseña</button>
          </div>
        </div>

        <div className="information-card">
          <div className="card-header">
            <div><h2>Información personal</h2><p>Datos registrados en el sistema.</p></div>
          </div>
          <form onSubmit={guardar}>
            <div className="form-grid">
              <div className="form-group"><label>Nombre completo</label><input type="text" disabled={!editando} value={formulario.nombre} onChange={(e) => setFormulario({ ...formulario, nombre: e.target.value })} /></div>
              <div className="form-group"><label>Correo</label><input type="email" disabled={!editando} value={formulario.correo} onChange={(e) => setFormulario({ ...formulario, correo: e.target.value })} /></div>
              <div className="form-group"><label>Teléfono</label><input type="text" disabled={!editando} value={formulario.telefono} onChange={(e) => setFormulario({ ...formulario, telefono: e.target.value })} /></div>
              <div className="form-group"><label>Documento</label><input type="text" disabled value={usuarioActual.documento} /></div>
              <div className="form-group"><label>Rol</label><input type="text" disabled value={usuarioActual.nombreRol} /></div>
              <div className="form-group"><label>Estado</label><input type="text" disabled value={usuarioActual.nombreEstado} /></div>
            </div>
            {editando && <button type="submit" className="btn-primary">Guardar cambios</button>}
          </form>
        </div>
      </section>

      {ventanaClave && (
        <VentanaSimple titulo="Cambiar contraseña" alCerrar={() => setVentanaClave(false)}>
          <form onSubmit={cambiarClave}>
            <div className="sgsp-form-grid">
              <Campo etiqueta="Contraseña actual" completo><input type="password" value={clave.actual} onChange={(e) => setClave({ ...clave, actual: e.target.value })} /></Campo>
              <Campo etiqueta="Nueva contraseña"><input type="password" value={clave.nueva} onChange={(e) => setClave({ ...clave, nueva: e.target.value })} /></Campo>
              <Campo etiqueta="Confirmar contraseña"><input type="password" value={clave.confirmar} onChange={(e) => setClave({ ...clave, confirmar: e.target.value })} /></Campo>
            </div>
            <AccionesFormulario alCancelar={() => setVentanaClave(false)} textoGuardar="Actualizar" />
          </form>
        </VentanaSimple>
      )}
    </main>
  )
}
