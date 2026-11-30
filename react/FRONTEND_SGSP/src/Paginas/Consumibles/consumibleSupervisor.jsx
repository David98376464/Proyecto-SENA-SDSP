import { useState } from 'react'
import { usarApp } from '../../Contexto/appContext'
import { usarEstilos, bloquePagina } from '../../Utilidades/usarEstilos'
import Encabezado from '../../Componentes/ui/encabezado'
import { VentanaSimple, FilaDetalle } from '../../Componentes/ui/modal'
import { contieneTexto } from '../../Utilidades/utilidades'
import { obtenerIdsProyectosVisibles } from '../../Servicios/servicioProyectos'
import { obtenerConsumiblesDeProyectos, contarConsumiblesPorEstado } from '../../Servicios/servicioConsumibles'
import estilos from '../../assets/css/materiales-supervisor.css?inline'

const CLASE_STOCK = { Disponible: 'available', Agotado: 'empty' }

export default function ConsumibleSupervisor() {
  usarEstilos(bloquePagina('materiales-supervisor', estilos))
  const { usuarioActual } = usarApp()
  const [busqueda, setBusqueda] = useState('')
  const [detalle, setDetalle] = useState(null)

  const idsMisProyectos = obtenerIdsProyectosVisibles('Supervisor', usuarioActual.id)
  const todos = obtenerConsumiblesDeProyectos(idsMisProyectos)

  const materiales = []
  for (let i = 0; i < todos.length; i++) {
    if (contieneTexto(todos[i].nombre + ' ' + todos[i].descripcion, busqueda)) {
      materiales.push(todos[i])
    }
  }
  const bajos = materiales.length - contarConsumiblesPorEstado(materiales, 'Disponible')

  return (
    <main className="main-content">
      <Encabezado titulo="Materiales" subtitulo="Consulta y controla los materiales de tus proyectos" />

      <section className="materials-summary">
        <div className="summary-card">
          <div className="summary-icon blue">📦</div>
          <div className="summary-info">
            <span>Total de materiales</span>
            <strong>{materiales.length}</strong>
            <small>{bajos} agotados</small>
          </div>
        </div>
      </section>

      <section className="materials-section">
        <div className="section-header">
          <div>
            <h2>Inventario de materiales</h2>
            <p>Materiales disponibles para los proyectos bajo tu supervisión</p>
          </div>
          <div className="section-header-tools">
            <div className="search-box">
              <span>🔎</span>
              <input type="text" placeholder="Buscar material..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
            </div>
          </div>
        </div>
        <div className="materials-table-container">
          <table className="materials-table">
            <thead><tr><th>Material</th><th>Proyecto</th><th>Acción</th></tr></thead>
            <tbody>
              {materiales.map((c) => (
                <tr className="material-row" key={c.clave}>
                  <td>
                    <div className="material-name">
                      <div className="material-icon">{c.icono}</div>
                      <div><strong>{c.nombre}</strong><span>{c.descripcion}</span></div>
                    </div>
                  </td>
                  <td>{c.nombreProyecto}</td>
                  <td><button className="view-material" type="button" onClick={() => setDetalle(c)}>Ver detalle</button></td>
                </tr>
              ))}
              {materiales.length === 0 && <tr><td colSpan="3" className="sgsp-vacio">No hay materiales para mostrar.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      {detalle && (
        <VentanaSimple titulo={detalle.nombre} alCerrar={() => setDetalle(null)}>
          <FilaDetalle etiqueta="Descripción" valor={detalle.descripcion} />
          <FilaDetalle etiqueta="Categoría" valor={detalle.categoria} />
          <FilaDetalle etiqueta="Proyecto" valor={detalle.nombreProyecto} />
          <FilaDetalle etiqueta="Cantidad" valor={`${detalle.cantidad} ${detalle.nombreUnidad}`} />
          <FilaDetalle etiqueta="Estado" valor={<span className={`status ${CLASE_STOCK[detalle.estadoStock]}`}>{detalle.estadoStock}</span>} />
        </VentanaSimple>
      )}
    </main>
  )
}
