import { useState } from 'react'
import EstadoProyecto from './estadoProyecto'
import EstadoTarea from './estadoTarea'
import EstadoUsuario from './estadoUsuario'
import EstadoCliente from './estadoCliente'

const PESTANAS = [
  { clave: 'proyecto', texto: 'Proyecto', Componente: EstadoProyecto },
  { clave: 'tarea', texto: 'Tarea', Componente: EstadoTarea },
  { clave: 'usuario', texto: 'Usuario', Componente: EstadoUsuario },
  { clave: 'cliente', texto: 'Cliente', Componente: EstadoCliente },
]

export default function Estados() {
  const [activa, setActiva] = useState('proyecto')
  let Componente = PESTANAS[0].Componente
  for (let i = 0; i < PESTANAS.length; i++) {
    if (PESTANAS[i].clave === activa) {
      Componente = PESTANAS[i].Componente
    }
  }

  const pestanas = (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 18 }}>
      {PESTANAS.map((p) => (
        <button key={p.clave} type="button" className={activa === p.clave ? 'save-project-btn' : 'cancel-btn'} onClick={() => setActiva(p.clave)}>
          Estados de {p.texto.toLowerCase()}
        </button>
      ))}
    </div>
  )

  return <Componente key={activa} arriba={pestanas} />
}
