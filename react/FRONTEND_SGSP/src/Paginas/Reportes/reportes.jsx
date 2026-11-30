import { useState } from 'react'
import * as XLSX from 'xlsx'
import { usarApp } from '../../Contexto/appContext'
import { usarEstilos, bloquePagina } from '../../Utilidades/usarEstilos'
import Encabezado from '../../Componentes/ui/encabezado'
import { obtenerProyectosVisibles } from '../../Servicios/servicioProyectos'
import { obtenerReporte, obtenerResumenReporte } from '../../Servicios/servicioReportes'
import estilosAdmin from '../../assets/css/reportes.css?inline'
import estilosSupervisor from '../../assets/css/reportes-supervisor.css?inline'

export default function Reportes() {
  const { sesion, usuarioActual } = usarApp()
  usarEstilos(bloquePagina(`reportes-${sesion.rol}`, sesion.rol === 'Administrador' ? estilosAdmin : estilosSupervisor))

  const [tipo, setTipo] = useState('proyectos')
  const [idProyecto, setIdProyecto] = useState('all')

  const proyectos = obtenerProyectosVisibles(sesion.rol, usuarioActual.id)
  const ids = []
  for (let i = 0; i < proyectos.length; i++) {
    ids.push(proyectos[i].id)
  }

  const reporte = obtenerReporte(tipo, ids, idProyecto)
  const columnas = reporte.columnas
  const filas = reporte.filas

  function exportarExcel() {
    const hoja = XLSX.utils.aoa_to_sheet([columnas, ...filas])
    const libro = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(libro, hoja, tipo)
    XLSX.writeFile(libro, `reporte-${tipo}.xlsx`)
  }

  const totales = obtenerResumenReporte(ids)
  const resumen = [
    { clase: 'projects', icono: '📁', texto: 'Proyectos', valor: totales.proyectos },
    { clase: 'tasks', icono: '✓', texto: 'Tareas', valor: totales.tareas },
    { clase: 'employees', icono: '👥', texto: 'Empleados', valor: totales.empleados },
    { clase: 'materials', icono: '▤', texto: 'Materiales', valor: totales.materiales },
  ]

  return (
    <main className="main-content">
      <Encabezado titulo="Reportes" subtitulo="Consulta y exporta información del sistema" />

      <section className="reports-content">
        <div className="reports-toolbar">
          <div className="report-filter">
            <label>Tipo de reporte</label>
            <select value={tipo} onChange={(e) => setTipo(e.target.value)}>
              <option value="proyectos">Proyectos</option>
              <option value="tareas">Tareas</option>
              <option value="empleados">Empleados</option>
              <option value="materiales">Materiales</option>
            </select>
          </div>
          <div className="report-filter">
            <label>Proyecto</label>
            <select value={idProyecto} onChange={(e) => setIdProyecto(e.target.value)}>
              <option value="all">Todos los proyectos</option>
              {proyectos.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
            </select>
          </div>
          <button type="button" className="generate-report-btn" onClick={exportarExcel}>📊 Exportar a Excel</button>
        </div>

        <section className="report-summary">
          <div className="section-title"><h2>Resumen general</h2></div>
          <div className="summary-grid">
            {resumen.map((r) => (
              <div className="summary-card" key={r.texto}>
                <div className={`summary-icon ${r.clase}`}>{r.icono}</div>
                <div className="summary-info"><span>{r.texto}</span><strong>{r.valor}</strong></div>
              </div>
            ))}
          </div>
        </section>

        <section className="report-card">
          <div className="report-card-header"><h2>Reporte de {tipo}</h2></div>
          <div className="report-table-container">
            <table>
              <thead><tr>{columnas.map((c) => <th key={c}>{c}</th>)}</tr></thead>
              <tbody>
                {filas.map((f, i) => <tr key={i}>{f.map((v, j) => <td key={j}>{v}</td>)}</tr>)}
                {filas.length === 0 && <tr><td colSpan={columnas.length} className="sgsp-vacio">Sin datos para este reporte.</td></tr>}
              </tbody>
            </table>
          </div>
          <div className="report-card-footer">{filas.length} registro(s)</div>
        </section>
      </section>
    </main>
  )
}
