import { useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { usarApp } from '../../../Contexto/appContext'
import VentanaFormulario, { Campo, AccionesFormulario } from '../../../Componentes/ui/modal'
import { confirmar } from '../../../Utilidades/utilidades'
import { obtenerConsumiblesPorProyecto, crearConsumible, actualizarConsumible, eliminarConsumible } from '../../../Servicios/servicioConsumibles'
import { obtenerCatalogo } from '../../../Servicios/servicioCatalogos'

const FORMULARIO_VACIO = { nombre: '', cantidad: '', idUnidadMedida: '' }

export default function ConsumibleProyecto() {
  const { proyecto, puedeGestionar, rutaProyecto } = useOutletContext()
  const { refrescar } = usarApp()
  const [ventana, setVentana] = useState(false)
  const [idEditando, setIdEditando] = useState(null)
  const [formulario, setFormulario] = useState(FORMULARIO_VACIO)

  const materiales = obtenerConsumiblesPorProyecto(proyecto.id)
  const unidadesMedida = obtenerCatalogo('unidadesMedida')
  const cambiar = (campo) => (e) => setFormulario({ ...formulario, [campo]: e.target.value })

  function abrirNuevo() {
    setIdEditando(null)
    setFormulario(FORMULARIO_VACIO)
    setVentana(true)
  }

  function abrirEdicion(c) {
    setIdEditando(c)
    setFormulario({ nombre: c.nombre, cantidad: String(c.cantidad), idUnidadMedida: c.idUnidadMedida })
    setVentana(true)
  }

  function guardar(evento) {
    evento.preventDefault()
    if (!formulario.nombre.trim() || formulario.cantidad === '' || Number(formulario.cantidad) < 0 || !formulario.idUnidadMedida) {
      alert('Completa el material, una cantidad válida y la unidad de medida.')
      return
    }
    const datos = { nombre: formulario.nombre, cantidad: Number(formulario.cantidad), idUnidadMedida: formulario.idUnidadMedida }

    let resultado
    if (idEditando) {
      resultado = actualizarConsumible(idEditando.idProyecto, idEditando.numero, datos)
    } else {
      resultado = crearConsumible({ ...datos, idProyecto: proyecto.id })
    }
    if (!resultado.exito) {
      alert(resultado.mensaje)
      return
    }
    setVentana(false)
    refrescar()
  }

  function borrar(c) {
    if (confirmar(`¿Eliminar el material "${c.nombre}" del proyecto?`)) {
      eliminarConsumible(c.idProyecto, c.numero)
      refrescar()
    }
  }

  return (
    <>
      <div className="mat-card">
        <div className="mat-card-top">
          <div className="mat-actions">
            {puedeGestionar && <button type="button" className="btn-add-mat" onClick={abrirNuevo}>+ Agregar material</button>}
            <Link to={rutaProyecto} className="btn-back">Volver al resumen</Link>
          </div>
          <div className="mat-stats"><span>{materiales.length} Registros de uso</span></div>
        </div>

        <div className="table-container">
          <table className="mat-table">
            <thead>
              <tr><th>Material</th><th>Cantidad Utilizada</th><th>Unidad</th>{puedeGestionar && <th>Acciones</th>}</tr>
            </thead>
            <tbody>
              {materiales.map((c) => (
                <tr key={c.clave}>
                  <td><div className="mat-name-col"><div className="mat-icon">{c.icono}</div><strong>{c.nombre}</strong></div></td>
                  <td><strong className="text-normal">{c.cantidad}</strong></td>
                  <td>{c.nombreUnidad}</td>
                  {puedeGestionar && (
                    <td>
                      <button type="button" className="btn-delete" title="Editar registro" onClick={() => abrirEdicion(c)} style={{ marginRight: 6 }}>✎</button>
                      <button type="button" className="btn-delete" title="Eliminar registro" onClick={() => borrar(c)}>🗑</button>
                    </td>
                  )}
                </tr>
              ))}
              {materiales.length === 0 && <tr><td colSpan="4" style={{ textAlign: 'center', color: '#94a3b8', padding: 20 }}>No hay materiales registrados en este proyecto.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      <VentanaFormulario abierto={ventana} titulo={idEditando ? 'Editar material' : 'Agregar material'} alCerrar={() => setVentana(false)}>
        <form onSubmit={guardar}>
          <div className="sgsp-form-grid">
            <Campo etiqueta="Tipo de material" completo><input type="text" placeholder="Ej. Tomacorriente Duplex" value={formulario.nombre} onChange={cambiar('nombre')} /></Campo>
            <Campo etiqueta="Cantidad"><input type="number" min="0" value={formulario.cantidad} onChange={cambiar('cantidad')} /></Campo>
            <Campo etiqueta="Unidad de medida">
              <select value={formulario.idUnidadMedida} onChange={cambiar('idUnidadMedida')}>
                <option value="">Seleccione una unidad...</option>
                {unidadesMedida.map((u) => <option key={u.id} value={u.id}>{u.nombre}</option>)}
              </select>
            </Campo>
          </div>
          <AccionesFormulario alCancelar={() => setVentana(false)} textoGuardar={idEditando ? 'Guardar cambios' : 'Finalizar'} />
        </form>
      </VentanaFormulario>
    </>
  )
}
