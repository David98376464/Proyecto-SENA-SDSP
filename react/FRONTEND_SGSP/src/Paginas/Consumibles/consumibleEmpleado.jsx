import { useState } from 'react'
import { usarApp } from '../../Contexto/appContext'
import { usarEstilos, bloquePagina } from '../../Utilidades/usarEstilos'
import Encabezado from '../../Componentes/ui/encabezado'
import { contieneTexto } from '../../Utilidades/utilidades'
import { obtenerIdsProyectosDeUsuario } from '../../Servicios/servicioAsignaciones'
import { obtenerConsumiblesDeProyectos, contarConsumiblesPorEstado, registrarUsoConsumible } from '../../Servicios/servicioConsumibles'
import estilos from '../../assets/css/materiales-empleado.css?inline'

const CLASE_STOCK = { Disponible: 'available', Agotado: 'finished' }

export default function ConsumibleEmpleado() {
  usarEstilos(bloquePagina('materiales-empleado', estilos))
  const { usuarioActual, refrescar } = usarApp()
  const [busqueda, setBusqueda] = useState('')
  const [filtroEstado, setFiltroEstado] = useState('todos')

  const idsMisProyectos = obtenerIdsProyectosDeUsuario(usuarioActual.id)
  const mios = obtenerConsumiblesDeProyectos(idsMisProyectos)

  const visibles = []
  for (let i = 0; i < mios.length; i++) {
    const c = mios[i]
    if (contieneTexto(c.nombre + ' ' + c.descripcion, busqueda) && (filtroEstado === 'todos' || c.estadoStock === filtroEstado)) {
      visibles.push(c)
    }
  }

  function registrarUso(c) {
    const texto = window.prompt(`¿Cuántas unidades de "${c.nombre}" usaste? (disponibles: ${c.cantidad})`)
    if (texto === null) return
    const resultado = registrarUsoConsumible(c.idProyecto, c.numero, texto, usuarioActual.nombre)
    if (!resultado.exito) {
      alert(resultado.mensaje)
      return
    }
    refrescar()
  }

  const resumen = [
    { clase: 'total', icono: '▤', texto: 'Materiales asignados', valor: mios.length },
    { clase: 'available', icono: '✓', texto: 'Disponibles', valor: contarConsumiblesPorEstado(mios, 'Disponible') },
    { clase: 'finished', icono: '✓', texto: 'Agotados', valor: contarConsumiblesPorEstado(mios, 'Agotado') },
  ]

  return (
    <main className="main-content">
      <Encabezado titulo="Materiales" subtitulo="Consulta los materiales de tus proyectos" />

      <section className="material-summary">
        {resumen.map((r) => (
          <div className="summary-card" key={r.texto}>
            <div className={`summary-icon ${r.clase}`}>{r.icono}</div>
            <div><span>{r.texto}</span><strong>{r.valor}</strong></div>
          </div>
        ))}
      </section>

      <section className="materials-section">
        <div className="section-header">
          <div>
            <h2>Materiales asignados</h2>
            <p>Revisa las cantidades y el estado de cada material</p>
          </div>
          <div className="filters">
            <div className="search-box">
              <span>⌕</span>
              <input type="text" placeholder="Buscar material..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
            </div>
            <select value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value)}>
              <option value="todos">Todos los estados</option>
              <option value="Disponible">Disponible</option>
              <option value="Agotado">Agotado</option>
            </select>
          </div>
        </div>
        <div className="materials-container">
          <div className="table-responsive">
            <table className="materials-table">
              <thead><tr><th>Material</th><th>Proyecto</th><th>Cantidad</th><th>Unidad</th><th>Estado</th><th>Acción</th></tr></thead>
              <tbody>
                {visibles.map((c) => {
                  const estado = c.estadoStock
                  return (
                    <tr key={c.clave}>
                      <td>
                        <div className="material-name">
                          <div className="material-icon">{c.nombre[0]}</div>
                          <div><strong>{c.nombre}</strong><span>{c.categoria}</span></div>
                        </div>
                      </td>
                      <td>{c.nombreProyecto}</td>
                      <td>{c.cantidad}</td>
                      <td>{c.nombreUnidad}</td>
                      <td><span className={`material-status ${CLASE_STOCK[estado]}`}>{estado}</span></td>
                      <td><button className="btn-material" disabled={c.cantidad === 0} onClick={() => registrarUso(c)}>Registrar uso</button></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  )
}
