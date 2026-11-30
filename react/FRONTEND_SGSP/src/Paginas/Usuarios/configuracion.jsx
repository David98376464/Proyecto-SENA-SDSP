import { useState } from 'react'
import { usarApp } from '../../Contexto/appContext'
import { usarEstilos, bloquePagina } from '../../Utilidades/usarEstilos'
import Encabezado from '../../Componentes/ui/encabezado'
import { actualizarPerfil } from '../../Servicios/servicioUsuarios'
import { cambiarClave as cambiarClaveServicio } from '../../Servicios/servicioAuth'
import estilosAdmin from '../../assets/css/configuracion.css?inline'
import estilosSupervisor from '../../assets/css/configuracion-supervisor.css?inline'

export default function Configuracion() {
  const { sesion, usuarioActual, refrescar } = usarApp()
  usarEstilos(bloquePagina(`configuracion-${sesion.rol}`, sesion.rol === 'Administrador' ? estilosAdmin : estilosSupervisor))

  const [perfil, setPerfil] = useState({ nombre: usuarioActual.nombre, correo: usuarioActual.correo, telefono: usuarioActual.telefono })
  const [clave, setClave] = useState({ actual: '', nueva: '', confirmar: '' })

  function guardarPerfil(evento) {
    evento.preventDefault()
    const resultado = actualizarPerfil(usuarioActual.id, perfil)
    if (!resultado.exito) {
      alert(resultado.mensaje)
      return
    }
    refrescar()
    alert('Perfil actualizado correctamente.')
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
    setClave({ actual: '', nueva: '', confirmar: '' })
    alert('Contraseña actualizada correctamente.')
  }

  return (
    <main className="main-content">
      <Encabezado titulo="Configuración" subtitulo="Administra la información de tu cuenta" />

      <section className="configuration-content">
        <div className="configuration-card">
          <div className="configuration-card-header">
            <div><h2>Información del perfil</h2><p>Actualiza la información de tu cuenta.</p></div>
          </div>
          <form onSubmit={guardarPerfil}>
            <div className="form-row">
              <div className="form-group"><label>Nombre completo</label><input type="text" value={perfil.nombre} onChange={(e) => setPerfil({ ...perfil, nombre: e.target.value })} /></div>
              <div className="form-group"><label>Correo electrónico</label><input type="email" value={perfil.correo} onChange={(e) => setPerfil({ ...perfil, correo: e.target.value })} /></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Teléfono</label><input type="tel" value={perfil.telefono} onChange={(e) => setPerfil({ ...perfil, telefono: e.target.value })} /></div>
              <div className="form-group"><label>Rol</label><input type="text" value={usuarioActual.nombreRol} disabled /></div>
            </div>
            <button type="submit" className="btn-primary">Guardar cambios</button>
          </form>
        </div>

        <div className="configuration-card">
          <div className="configuration-card-header">
            <div><h2>Seguridad</h2><p>Cambia tu contraseña.</p></div>
          </div>
          <form onSubmit={cambiarClave}>
            <div className="form-row">
              <div className="form-group"><label>Contraseña actual</label><input type="password" value={clave.actual} onChange={(e) => setClave({ ...clave, actual: e.target.value })} /></div>
              <div className="form-group"><label>Nueva contraseña</label><input type="password" value={clave.nueva} onChange={(e) => setClave({ ...clave, nueva: e.target.value })} /></div>
              <div className="form-group"><label>Confirmar contraseña</label><input type="password" value={clave.confirmar} onChange={(e) => setClave({ ...clave, confirmar: e.target.value })} /></div>
            </div>
            <button type="submit" className="btn-primary">Actualizar contraseña</button>
          </form>
        </div>
      </section>
    </main>
  )
}
