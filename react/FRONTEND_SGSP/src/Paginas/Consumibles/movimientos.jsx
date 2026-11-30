import CatalogoCrud from '../../Componentes/ui/catalogoCrud'
import { formatearFecha } from '../../Utilidades/utilidades'
import { obtenerCatalogo } from '../../Servicios/servicioCatalogos'
import { obtenerOpcionesConsumibles } from '../../Servicios/servicioConsumibles'
import { obtenerMovimientos, crearMovimiento, actualizarMovimiento, eliminarMovimiento } from '../../Servicios/servicioMovimientos'

const CONFIG = {
  titulo: 'Movimientos de consumibles',
  subtitulo: 'Entradas y salidas de material',
  singular: 'movimiento',
  campos: [
    { clave: 'claveConsumible', etiqueta: 'Consumible', tipo: 'lista', obligatorio: true, opciones: () => obtenerOpcionesConsumibles() },
    { clave: 'idTipoMovimiento', etiqueta: 'Tipo de movimiento', tipo: 'lista', obligatorio: true, opciones: () => obtenerCatalogo('tiposMovimiento') },
    { clave: 'cantidad', etiqueta: 'Cantidad', tipo: 'numero', obligatorio: true },
    { clave: 'fecha', etiqueta: 'Fecha', tipo: 'date', obligatorio: true },
    { clave: 'observacion', etiqueta: 'Observación', tipo: 'texto-largo', ancho: 'completo' },
  ],
  columnas: [
    { etiqueta: 'Consumible', valor: (r) => <strong>{r.nombreConsumible}</strong> },
    { etiqueta: 'Tipo', valor: (r) => <span className={`status ${r.efecto === 'Suma' ? 'active' : 'pending'}`}>{r.nombreTipo}</span> },
    { etiqueta: 'Cantidad', valor: (r) => r.cantidad },
    { etiqueta: 'Fecha', valor: (r) => formatearFecha(r.fecha) },
    { etiqueta: 'Observación', valor: (r) => r.observacion },
  ],
  servicio: {
    obtener: obtenerMovimientos,
    crear: crearMovimiento,
    actualizar: (registro, datos) => actualizarMovimiento(registro.idProyecto, registro.numero, datos),
    eliminar: (registro) => eliminarMovimiento(registro.idProyecto, registro.numero),
  },
}

export default function Movimientos() {
  return <CatalogoCrud config={CONFIG} />
}
