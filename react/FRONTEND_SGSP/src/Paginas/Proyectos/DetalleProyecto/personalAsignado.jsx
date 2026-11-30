import { useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { usarApp } from '../../../Contexto/appContext'
import VentanaFormulario from '../../../Componentes/ui/modal'
import { formatearFecha, confirmar } from '../../../Utilidades/utilidades'
import { obtenerPersonalDeProyecto, asignarUsuarioAProyecto, quitarUsuarioDeProyecto } from '../../../Servicios/servicioAsignaciones'
import { obtenerUsuariosSinAdministrador } from '../../../Servicios/servicioUsuarios'

export default function PersonalAsignado() {
  const { proyecto, puedeGestionar, rutaProyecto } = useOutletContext()
  const { refrescar } = usarApp()
  const [ventanaAbierta, setVentanaAbierta] = useState(false)

  const asignados = obtenerPersonalDeProyecto(proyecto.id)
  const empresa = obtenerUsuariosSinAdministrador()

  function estaAsignadoAlProyecto(idUsuario) {
    for (let i = 0; i < asignados.length; i++) {
      if (asignados[i].idUsuario === idUsuario) {
        return true
      }
    }
    return false
  }

  function agregar(idUsuario) {
    asignarUsuarioAProyecto(idUsuario, proyecto.id)
    refrescar()
  }

  function quitar(asignacion) {
    if (confirmar(`¿Quitar a ${asignacion.nombre} de este proyecto?`)) {
      quitarUsuarioDeProyecto(asignacion.idUsuario, proyecto.id)
      refrescar()
    }
  }

  return (
    <>
      <div className="personal-card">
        <div className="personal-card-top">
          <div className="personal-actions">
            {puedeGestionar && <button type="button" className="btn-add-personal" onClick={() => setVentanaAbierta(true)}>+ Agregar personal</button>}
            <Link to={rutaProyecto} className="btn-back">Volver</Link>
          </div>
          <div className="personal-stats"><span>{asignados.length} Empleados asignados</span></div>
        </div>

        <div className="table-container">
          <table className="personal-table">
            <thead>
              <tr><th>N°</th><th>Nombre de empleado</th><th>Número de empleado</th><th>Oficio / Cargo</th><th>Inicio</th>{puedeGestionar && <th>Acciones</th>}</tr>
            </thead>
            <tbody>
              {asignados.map((a, indice) => {
                                return (
                  <tr key={a.idUsuario}>
                    <td>{indice + 1}</td>
                    <td>{a.nombre}</td>
                    <td>{a.documento}</td>
                    <td><span className="badge-oficio">{a.nombreEspecialidad}</span></td>
                    <td>{a.fechaInicio ? formatearFecha(a.fechaInicio) : '-'}</td>
                    {puedeGestionar && <td><button type="button" className="btn-delete" title="Quitar del proyecto" onClick={() => quitar(a)}>🗑</button></td>}
                  </tr>
                )
              })}
              {asignados.length === 0 && (
                <tr><td colSpan="6" style={{ textAlign: 'center', color: '#94a3b8', padding: 20 }}>No hay personal asignado a este proyecto.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <VentanaFormulario abierto={ventanaAbierta} titulo="Seleccionar empleado de la empresa" ancha alCerrar={() => setVentanaAbierta(false)}>
        <p style={{ fontSize: 12, color: '#64748b', marginBottom: 15, textAlign: 'center' }}>Haz clic en el botón "+" para incorporar al empleado al proyecto actual:</p>
        <div className="table-container" style={{ maxHeight: 350, overflowY: 'auto', border: '1px solid #e2e8f0', borderRadius: 6 }}>
          <table className="personal-table" style={{ margin: 0 }}>
            <thead style={{ position: 'sticky', top: 0, zIndex: 1 }}>
              <tr><th>Nombre</th><th>Cargo</th><th>Documento</th><th>Acción</th></tr>
            </thead>
            <tbody>
              {empresa.map((u) => {
                const yaAsignado = estaAsignadoAlProyecto(u.id)
                return (
                  <tr key={u.id}>
                    <td><strong>{u.nombre}</strong></td>
                    <td>{u.nombreEspecialidad}</td>
                    <td>{u.documento}</td>
                    <td>
                      {yaAsignado ? (
                        <span style={{ color: '#16a34a', fontWeight: 600, fontSize: 12 }}>Asignado ✓</span>
                      ) : (
                        <button type="button" style={{ background: '#0073a8', color: 'white', border: 'none', padding: '5px 12px', borderRadius: 4, cursor: 'pointer' }} onClick={() => agregar(u.id)}>+</button>
                      )}
                    </td>
                  </tr>
                )
              })}
              {empresa.length === 0 && (
                <tr><td colSpan="4" style={{ textAlign: 'center', color: '#94a3b8', padding: 20 }}>No hay empleados registrados en la empresa. Ve a la sección "Empleados" para agregar uno.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </VentanaFormulario>
    </>
  )
}
