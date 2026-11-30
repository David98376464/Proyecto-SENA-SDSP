import { useState } from 'react'
import { usarApp } from '../../Contexto/appContext'
import { usarEstilos, bloquePagina } from '../../Utilidades/usarEstilos'
import Encabezado from '../../Componentes/ui/encabezado'
import { tienePermiso } from '../../Permisos/permisos'
import { contieneTexto } from '../../Utilidades/utilidades'
import { obtenerAvances, cambiarAvanceProyecto } from '../../Servicios/servicioProyectos'
import { obtenerCatalogo } from '../../Servicios/servicioCatalogos'
import estilos from '../../assets/css/avances-supervisor.css?inline'

export default function Avances() {
  usarEstilos(bloquePagina('avances', estilos))
  const { sesion, usuarioActual, refrescar } = usarApp()
  const [busqueda, setBusqueda] = useState('')
  const [filtro, setFiltro] = useState('all')

  const puedeEditar = tienePermiso(sesion.rol, 'proyecto', 'editar')
  const estadosProyecto = obtenerCatalogo('estadosProyecto')
  const avances = obtenerAvances(sesion.rol, usuarioActual.id)
  const proyectos = avances.proyectos
  const promedio = avances.promedio
  const completados = avances.completados

  const visibles = []
  for (let i = 0; i < proyectos.length; i++) {
    const p = proyectos[i]
    if (contieneTexto(p.nombre, busqueda) && (filtro === 'all' || p.idEstadoProyecto === filtro)) {
      visibles.push(p)
    }
  }

  function cambiarAvance(idProyecto, valor) {
    cambiarAvanceProyecto(idProyecto, valor)
    refrescar()
  }

  return (
    <main className="main-content">
      <Encabezado titulo="Avance de proyectos" subtitulo="Consulta el progreso de cada proyecto" />

      <section className="progress-stats">
        <div className="stat-card"><span>Proyectos</span><strong>{proyectos.length}</strong></div>
        <div className="stat-card"><span>Avance promedio</span><strong>{promedio}%</strong></div>
        <div className="stat-card"><span>Completados</span><strong>{completados}</strong></div>
      </section>

      <section className="progress-container">
        <div className="progress-header">
          <h2>Seguimiento del proyecto</h2>
          <input type="text" placeholder="Buscar proyecto..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '12px 0' }}>
          <button className={`progress-filter${filtro === 'all' ? ' active' : ''}`} onClick={() => setFiltro('all')}>Todos</button>
          {estadosProyecto.map((e) => (
            <button key={e.id} className={`progress-filter${filtro === String(e.id) ? ' active' : ''}`} onClick={() => setFiltro(String(e.id))}>{e.nombre}</button>
          ))}
        </div>

        {visibles.map((p) => {
                    const hechas = p.tareasHechas
          return (
            <article key={p.id} style={{ background: '#fff', borderRadius: 14, padding: 18, marginBottom: 14, boxShadow: '0 2px 8px rgba(0,0,0,.08)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <strong>{p.nombre}</strong>
                <span>{p.avance}% · {p.nombreEstado}</span>
              </div>
              <div style={{ background: '#E5E7EB', borderRadius: 8, height: 10, margin: '10px 0' }}>
                <div style={{ width: `${p.avance}%`, background: '#2F80ED', height: 10, borderRadius: 8 }}></div>
              </div>
              <small>{hechas} de {p.totalTareas} tareas completadas</small>
              {puedeEditar && (
                <input type="range" min="0" max="100" value={p.avance} style={{ width: '100%', marginTop: 8 }} onChange={(e) => cambiarAvance(p.id, e.target.value)} />
              )}
            </article>
          )
        })}
        {visibles.length === 0 && <p className="sgsp-vacio">No se encontraron proyectos.</p>}
      </section>
    </main>
  )
}
