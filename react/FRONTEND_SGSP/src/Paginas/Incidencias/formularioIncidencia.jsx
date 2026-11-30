import { useState } from 'react'
import VentanaFormulario, { Campo, AccionesFormulario } from '../../Componentes/ui/modal'
import { PRIORIDADES, ESTADOS_INCIDENCIA, CATEGORIAS_INCIDENCIA, obtenerFechaHoy } from '../../Utilidades/utilidades'

function valoresIniciales(incidencia, idProyectoFijo) {
  if (incidencia) {
    return {
      titulo: incidencia.titulo,
      idProyecto: incidencia.idProyecto,
      categoria: incidencia.categoria,
      prioridad: incidencia.prioridad,
      fecha: incidencia.fecha,
      estado: incidencia.estado,
      descripcion: incidencia.descripcion || '',
    }
  }
  return {
    titulo: '',
    idProyecto: idProyectoFijo ? idProyectoFijo : '',
    categoria: '',
    prioridad: 'Media',
    fecha: obtenerFechaHoy(),
    estado: 'Pendiente',
    descripcion: '',
  }
}

export default function FormularioIncidencia({ incidencia = null, proyectos = [], idProyectoFijo = null, alGuardar, alCerrar }) {
  const [formulario, setFormulario] = useState(() => valoresIniciales(incidencia, idProyectoFijo))
  const cambiar = (campo) => (e) => setFormulario({ ...formulario, [campo]: e.target.value })

  function enviar(evento) {
    evento.preventDefault()
    alGuardar({ ...formulario, titulo: formulario.titulo.trim() })
  }

  return (
    <VentanaFormulario titulo={incidencia ? 'Editar incidencia' : 'Registrar incidencia'} alCerrar={alCerrar}>
      <form onSubmit={enviar}>
        <div className="sgsp-form-grid">
          <Campo etiqueta="Título de la incidencia" completo><input type="text" value={formulario.titulo} onChange={cambiar('titulo')} /></Campo>
          {!idProyectoFijo && (
            <Campo etiqueta="Proyecto">
              <select value={formulario.idProyecto} onChange={cambiar('idProyecto')}>
                <option value="">Seleccionar proyecto</option>
                {proyectos.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
              </select>
            </Campo>
          )}
          <Campo etiqueta="Categoría">
            <select value={formulario.categoria} onChange={cambiar('categoria')}>
              <option value="">Seleccionar categoría</option>
              {CATEGORIAS_INCIDENCIA.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </Campo>
          <Campo etiqueta="Prioridad">
            <select value={formulario.prioridad} onChange={cambiar('prioridad')}>
              {PRIORIDADES.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </Campo>
          <Campo etiqueta="Fecha"><input type="date" value={formulario.fecha} onChange={cambiar('fecha')} /></Campo>
          {incidencia && (
            <Campo etiqueta="Estado">
              <select value={formulario.estado} onChange={cambiar('estado')}>
                {ESTADOS_INCIDENCIA.map((e) => <option key={e} value={e}>{e}</option>)}
              </select>
            </Campo>
          )}
          <Campo etiqueta="Descripción" completo><textarea value={formulario.descripcion} onChange={cambiar('descripcion')}></textarea></Campo>
        </div>
        <AccionesFormulario alCancelar={alCerrar} textoGuardar="Guardar incidencia" />
      </form>
    </VentanaFormulario>
  )
}
