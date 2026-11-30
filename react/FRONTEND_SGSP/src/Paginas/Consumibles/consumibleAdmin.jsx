import { useState } from 'react'
import { usarApp } from '../../Contexto/appContext'
import { usarEstilos, bloquePagina } from '../../Utilidades/usarEstilos'
import Encabezado from '../../Componentes/ui/encabezado'
import VentanaFormulario, { Campo, AccionesFormulario, DetalleGrid } from '../../Componentes/ui/modal'
import { confirmar, contieneTexto } from '../../Utilidades/utilidades'
import { obtenerConsumibles, crearConsumible, actualizarConsumible, eliminarConsumible } from '../../Servicios/servicioConsumibles'
import { obtenerProyectos } from '../../Servicios/servicioProyectos'
import { obtenerCatalogo } from '../../Servicios/servicioCatalogos'
import estilos from '../../assets/css/materiales.css?inline'

const FORMULARIO_VACIO = { nombre: '', descripcion: '', categoria: '', idProyecto: '', cantidad: '', idUnidadMedida: '' }
const CLASE_STOCK = { Disponible: 'available', Agotado: 'empty' }

export default function ConsumibleAdmin() {
  usarEstilos(bloquePagina('materiales-admin', estilos))
  const { refrescar } = usarApp()

  const [busqueda, setBusqueda] = useState('')
  const [filtroProyecto, setFiltroProyecto] = useState('all')
  const [modal, setModal] = useState(null)
  const [consumibleActual, setConsumibleActual] = useState(null)
  const [formulario, setFormulario] = useState(FORMULARIO_VACIO)

  const proyectos = obtenerProyectos()
  const unidadesMedida = obtenerCatalogo('unidadesMedida')

  const todos = obtenerConsumibles()
  const consumibles = []
  for (let i = 0; i < todos.length; i++) {
    const c = todos[i]
    if (contieneTexto(c.nombre + ' ' + c.descripcion + ' ' + c.categoria, busqueda) && (filtroProyecto === 'all' || c.idProyecto === filtroProyecto)) {
      consumibles.push(c)
    }
  }

  const cambiar = (campo) => (e) => setFormulario({ ...formulario, [campo]: e.target.value })

  function abrir(modo, c) {
    if (c) {
      setConsumibleActual(c)
      setFormulario({
        nombre: c.nombre,
        descripcion: c.descripcion,
        categoria: c.categoria,
        idProyecto: c.idProyecto,
        cantidad: String(c.cantidad),
        idUnidadMedida: c.idUnidadMedida,
      })
    } else {
      setConsumibleActual(null)
      setFormulario(FORMULARIO_VACIO)
    }
    setModal(modo)
  }

  function guardar(evento) {
    evento.preventDefault()
    if (!formulario.nombre.trim() || !formulario.categoria.trim() || !formulario.idProyecto || formulario.cantidad === '' || !formulario.idUnidadMedida) {
      alert('Por favor, completa todos los campos obligatorios.')
      return
    }
    let resultado
    if (modal === 'editar') {
      resultado = actualizarConsumible(consumibleActual.idProyecto, consumibleActual.numero, formulario)
    } else {
      resultado = crearConsumible(formulario)
    }
    if (!resultado.exito) {
      alert(resultado.mensaje)
      return
    }
    setModal(null)
    refrescar()
  }

  function borrar(c) {
    if (confirmar(`¿Estás seguro de que deseas eliminar "${c.nombre}"?`)) {
      eliminarConsumible(c.idProyecto, c.numero)
      refrescar()
    }
  }

  const ver = modal === 'ver' ? consumibleActual : null

  return (
    <main className="main-content">
      <Encabezado titulo="Materiales" subtitulo="Controla el inventario de materiales de los proyectos" />

      <div className="materials-content">
        <div className="materials-toolbar">
          <div className="material-search">
            <span>🔎</span>
            <input type="text" placeholder="Buscar material..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
          </div>
          <select value={filtroProyecto} onChange={(e) => setFiltroProyecto(e.target.value)}>
            <option value="all">Todos los proyectos</option>
            {proyectos.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
          </select>
          <button type="button" className="new-material-btn" onClick={() => abrir('nuevo')}>➕ Nuevo material</button>
        </div>

        <div className="materials-card">
          <div className="materials-card-header">
            <div>
              <h2>Lista de materiales</h2>
              <p>{consumibles.length === 1 ? '1 material' : `${consumibles.length} materiales`}</p>
            </div>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr><th>Material</th><th>Categoría</th><th>Proyecto</th><th>Cantidad</th><th>Unidad</th><th>Estado</th><th>Acciones</th></tr>
              </thead>
              <tbody>
                {consumibles.map((c) => {
                  const estado = c.estadoStock
                  return (
                    <tr key={c.clave}>
                      <td>
                        <div className="material-info">
                          <div className="material-icon">{c.icono}</div>
                          <div><strong>{c.nombre}</strong><span>{c.descripcion}</span></div>
                        </div>
                      </td>
                      <td>{c.categoria}</td>
                      <td>{c.nombreProyecto}</td>
                      <td>{c.cantidad}</td>
                      <td>{c.nombreUnidad}</td>
                      <td><span className={`material-status ${CLASE_STOCK[estado]}`}>{estado}</span></td>
                      <td>
                        <div className="material-actions">
                          <button type="button" title="Ver" onClick={() => abrir('ver', c)}>👁</button>
                          <button type="button" title="Editar" onClick={() => abrir('editar', c)}>✎</button>
                          <button type="button" title="Eliminar" onClick={() => borrar(c)}>🗑</button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
                {consumibles.length === 0 && <tr><td colSpan="7" className="sgsp-vacio">No se encontraron materiales.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <VentanaFormulario abierto={Boolean(modal)} titulo={modal === 'nuevo' ? 'Nuevo material' : modal === 'editar' ? 'Editar material' : 'Detalle del material'} alCerrar={() => setModal(null)}>
        {ver && (
          <>
            <DetalleGrid datos={[
              ['Material', ver.nombre],
              ['Categoría', ver.categoria],
              ['Proyecto', ver.nombreProyecto],
              ['Cantidad', `${ver.cantidad} ${ver.nombreUnidad}`],
              ['Estado', ver.estadoStock],
              ['Descripción', ver.descripcion],
            ]} />
            <AccionesFormulario alCancelar={() => setModal(null)} textoCancelar="Cerrar" textoGuardar={null} />
          </>
        )}
        {(modal === 'nuevo' || modal === 'editar') && (
          <form onSubmit={guardar}>
            <div className="sgsp-form-grid">
              <Campo etiqueta="Nombre"><input type="text" value={formulario.nombre} onChange={cambiar('nombre')} /></Campo>
              <Campo etiqueta="Categoría"><input type="text" value={formulario.categoria} onChange={cambiar('categoria')} /></Campo>
              <Campo etiqueta="Proyecto">
                <select value={formulario.idProyecto} onChange={cambiar('idProyecto')}>
                  <option value="">Seleccionar proyecto</option>
                  {proyectos.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
                </select>
              </Campo>
              <Campo etiqueta="Unidad de medida">
                <select value={formulario.idUnidadMedida} onChange={cambiar('idUnidadMedida')}>
                  <option value="">Seleccionar unidad</option>
                  {unidadesMedida.map((u) => <option key={u.id} value={u.id}>{u.nombre}</option>)}
                </select>
              </Campo>
              <Campo etiqueta="Cantidad" completo><input type="number" min="0" value={formulario.cantidad} onChange={cambiar('cantidad')} /></Campo>
              <Campo etiqueta="Descripción" completo><textarea value={formulario.descripcion} onChange={cambiar('descripcion')}></textarea></Campo>
            </div>
            <AccionesFormulario alCancelar={() => setModal(null)} textoGuardar="Guardar" />
          </form>
        )}
      </VentanaFormulario>
    </main>
  )
}
