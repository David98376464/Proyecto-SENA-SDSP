import CatalogoCrud from '../../Componentes/ui/catalogoCrud'
import { ESTADOS_HERRAMIENTA } from '../../Utilidades/utilidades'
import { obtenerProyectos } from '../../Servicios/servicioProyectos'
import { obtenerHerramientas, crearHerramienta, actualizarHerramienta, eliminarHerramienta } from '../../Servicios/servicioHerramientas'

const CONFIG = {
  titulo: 'Herramientas',
  subtitulo: 'Herramientas disponibles y su ubicación en los proyectos',
  singular: 'herramienta',
  campos: [
    { clave: 'nombre', etiqueta: 'Nombre', obligatorio: true },
    { clave: 'serial', etiqueta: 'Serial' },
    { clave: 'idProyecto', etiqueta: 'Proyecto', tipo: 'lista', obligatorio: true, opciones: () => obtenerProyectos() },
    { clave: 'estado', etiqueta: 'Estado', tipo: 'enum', obligatorio: true, opciones: ESTADOS_HERRAMIENTA },
    { clave: 'descripcion', etiqueta: 'Descripción', tipo: 'texto-largo', ancho: 'completo' },
  ],
  columnas: [
    { etiqueta: 'Herramienta', valor: (r) => <strong>{r.icono || '🔧'} {r.nombre}</strong> },
    { etiqueta: 'Serial', valor: (r) => r.serial },
    { etiqueta: 'Proyecto', valor: (r) => r.nombreProyecto },
    { etiqueta: 'Estado', valor: (r) => <span className={`status ${r.estado === 'Disponible' ? 'completed' : r.estado === 'En uso' ? 'active' : 'pending'}`}>{r.estado}</span> },
    { etiqueta: 'Descripción', valor: (r) => r.descripcion },
  ],
  servicio: {
    obtener: obtenerHerramientas,
    crear: crearHerramienta,
    actualizar: (registro, datos) => actualizarHerramienta(registro.idProyecto, registro.numero, datos),
    eliminar: (registro) => eliminarHerramienta(registro.idProyecto, registro.numero),
  },
}

export default function Herramientas() {
  return <CatalogoCrud config={CONFIG} />
}
