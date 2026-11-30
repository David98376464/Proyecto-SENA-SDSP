import { usarApp } from '../../Contexto/appContext'
import Encabezado from '../../Componentes/ui/encabezado'
import { formatearFecha } from '../../Utilidades/utilidades'
import { obtenerProyectosVisibles, calcularLineaDeTiempo } from '../../Servicios/servicioProyectos'

export default function Gantt() {
  const { usuarioActual } = usarApp()
  const proyectos = obtenerProyectosVisibles('Supervisor', usuarioActual.id)
  const linea = calcularLineaDeTiempo(proyectos)
  const meses = linea.meses
  const barras = linea.barras

  return (
    <main className="main-content">
      <Encabezado titulo="Diagrama de Gantt" subtitulo="Planeación en el tiempo de tus proyectos" />

      <section style={{ background: '#fff', borderRadius: 16, padding: 24, boxShadow: '0 2px 8px rgba(0,0,0,.08)', overflowX: 'auto' }}>
        {proyectos.length === 0 && <p className="sgsp-vacio">No tienes proyectos para mostrar.</p>}
        {proyectos.length > 0 && (
          <div style={{ minWidth: 640 }}>
            <div style={{ display: 'flex', marginLeft: 190, color: '#6B7280', fontSize: 12, marginBottom: 8 }}>
              {meses.map((m, i) => <span key={i} style={{ flex: 1 }}>{m}</span>)}
            </div>
            {barras.map((b) => {
              const p = b.proyecto
              return (
                <div key={p.id} style={{ display: 'flex', alignItems: 'center', marginBottom: 14 }}>
                  <div style={{ width: 190, fontSize: 14 }}>
                    <strong>{p.nombre}</strong>
                    <div style={{ color: '#6B7280', fontSize: 12 }}>{formatearFecha(p.fechaInicio)} – {formatearFecha(p.fechaFin)}</div>
                  </div>
                  <div style={{ flex: 1, position: 'relative', height: 28, background: '#F1F5F9', borderRadius: 8 }}>
                    <div style={{ position: 'absolute', left: `${b.izquierda}%`, width: `${b.ancho}%`, height: '100%', background: '#BFDBFE', borderRadius: 8, overflow: 'hidden' }} title={p.nombreEstado}>
                      <div style={{ width: `${p.avance}%`, height: '100%', background: '#0B5EA8', color: '#fff', fontSize: 12, paddingLeft: 8, lineHeight: '28px' }}>{p.avance}%</div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>
    </main>
  )
}
