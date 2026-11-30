import { useState } from 'react'
import { usarApp } from '../../Contexto/appContext'
import { usarEstilos, bloquePagina } from '../../Utilidades/usarEstilos'
import { confirmar } from '../../Utilidades/utilidades'
import { serviciosDeCatalogo } from '../../Servicios/servicioCatalogos'
import Encabezado from './encabezado'
import VentanaFormulario, { Campo, AccionesFormulario } from './modal'
import estilos from '../../assets/css/proyectos.css?inline'

export default function CatalogoCrud({ config, sinEncabezado = false, arriba = null }) {
  usarEstilos(bloquePagina('catalogo-crud', estilos))
  const { refrescar } = usarApp()

  let servicio = config.servicio
  if (!servicio) {
    servicio = serviciosDeCatalogo(config.catalogo)
  }

  const [busqueda, setBusqueda] = useState('')
  const [modalAbierto, setModalAbierto] = useState(false)
  const [registroEditando, setRegistroEditando] = useState(null)
  const [formulario, setFormulario] = useState({})

  let columnas = config.columnas
  if (!columnas) {
    columnas = []
    for (let i = 0; i < config.campos.length; i++) {
      columnas.push({ etiqueta: config.campos[i].etiqueta, clave: config.campos[i].clave })
    }
  }

  const todos = servicio.obtener()
  const registros = []
  for (let i = 0; i < todos.length; i++) {
    if (JSON.stringify(todos[i]).toLowerCase().includes(busqueda.toLowerCase().trim())) {
      registros.push(todos[i])
    }
  }

  function crearFormularioVacio() {
    const vacio = {}
    for (let i = 0; i < config.campos.length; i++) {
      vacio[config.campos[i].clave] = ''
    }
    return vacio
  }

  function abrirNuevo() {
    setRegistroEditando(null)
    setFormulario(crearFormularioVacio())
    setModalAbierto(true)
  }

  function abrirEdicion(registro) {
    const valores = {}
    for (let i = 0; i < config.campos.length; i++) {
      const clave = config.campos[i].clave
      if (registro[clave] === undefined || registro[clave] === null) {
        valores[clave] = ''
      } else {
        valores[clave] = registro[clave]
      }
    }
    setRegistroEditando(registro)
    setFormulario(valores)
    setModalAbierto(true)
  }

  function guardar(evento) {
    evento.preventDefault()

    for (let i = 0; i < config.campos.length; i++) {
      const campo = config.campos[i]
      if (campo.obligatorio && !String(formulario[campo.clave]).trim()) {
        alert(`Completa el campo "${campo.etiqueta}".`)
        return
      }
    }

    const limpio = {}
    for (let i = 0; i < config.campos.length; i++) {
      const campo = config.campos[i]
      if (campo.tipo === 'numero') {
        limpio[campo.clave] = Number(formulario[campo.clave])
      } else {
        limpio[campo.clave] = String(formulario[campo.clave]).trim()
      }
    }

    let resultado
    if (registroEditando) {
      resultado = servicio.actualizar(registroEditando, limpio)
    } else {
      resultado = servicio.crear(limpio)
    }

    if (!resultado.exito) {
      alert(resultado.mensaje)
      return
    }

    setModalAbierto(false)
    refrescar()
  }

  function borrar(registro) {
    const nombre = registro.nombre || registro.id || registro.numero
    if (!confirmar(`¿Eliminar ${config.singular} "${nombre}"?`)) return

    const resultado = servicio.eliminar(registro)
    if (!resultado.exito) {
      alert(resultado.mensaje)
      return
    }
    refrescar()
  }

  return (
    <main className="main-content">
      {!sinEncabezado && <Encabezado titulo={config.titulo} subtitulo={config.subtitulo} />}
      {arriba}

      <section className="projects-toolbar">
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input type="text" placeholder="Buscar..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
        </div>
        <button type="button" className="new-project-btn" onClick={abrirNuevo}>
          <span>+</span> Nuevo {config.singular}
        </button>
      </section>

      <section className="projects-panel">
        <div className="panel-header">
          <div>
            <h2>{config.titulo}</h2>
            <p>{config.subtitulo}</p>
          </div>
          <span className="project-count">{registros.length} registro(s)</span>
        </div>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                {columnas.map((c) => <th key={c.etiqueta}>{c.etiqueta}</th>)}
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {registros.map((r) => (
                <tr key={r.id || r.clave}>
                  {columnas.map((c) => <td key={c.etiqueta}>{c.valor ? c.valor(r) : r[c.clave]}</td>)}
                  <td>
                    <div className="action-buttons">
                      <button type="button" title="Editar" onClick={() => abrirEdicion(r)}>✎</button>
                      <button type="button" title="Eliminar" onClick={() => borrar(r)}>🗑</button>
                    </div>
                  </td>
                </tr>
              ))}
              {registros.length === 0 && (
                <tr><td colSpan={columnas.length + 1} className="sgsp-vacio">No hay registros.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <VentanaFormulario abierto={modalAbierto} titulo={`${registroEditando ? 'Editar' : 'Nuevo'} ${config.singular}`} alCerrar={() => setModalAbierto(false)}>
        <form onSubmit={guardar}>
          <div className="sgsp-form-grid">
            {config.campos.map((c) => {
              const cambiarValor = (e) => setFormulario({ ...formulario, [c.clave]: e.target.value })
              return (
                <Campo key={c.clave} etiqueta={c.etiqueta} completo={c.ancho === 'completo'}>
                  {c.tipo === 'enum' ? (
                    <select value={formulario[c.clave]} onChange={cambiarValor}>
                      <option value="">Seleccionar...</option>
                      {c.opciones.map((o) => <option key={o} value={o}>{o}</option>)}
                    </select>
                  ) : c.tipo === 'lista' ? (
                    <select value={formulario[c.clave]} onChange={cambiarValor}>
                      <option value="">Seleccionar...</option>
                      {c.opciones().map((o) => (
                        <option key={o.id} value={o.id}>{o.nombre}</option>
                      ))}
                    </select>
                  ) : c.tipo === 'texto-largo' ? (
                    <textarea value={formulario[c.clave]} onChange={cambiarValor}></textarea>
                  ) : (
                    <input type={c.tipo === 'numero' ? 'number' : c.tipo || 'text'} value={formulario[c.clave]} onChange={cambiarValor} />
                  )}
                </Campo>
              )
            })}
          </div>
          <AccionesFormulario alCancelar={() => setModalAbierto(false)} textoGuardar="Guardar" />
        </form>
      </VentanaFormulario>
    </main>
  )
}
