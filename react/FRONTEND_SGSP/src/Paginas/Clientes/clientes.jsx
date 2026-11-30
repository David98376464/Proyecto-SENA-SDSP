import CatalogoCrud from '../../Componentes/ui/catalogoCrud'
import { obtenerCatalogo } from '../../Servicios/servicioCatalogos'
import { obtenerClientes, crearCliente, actualizarCliente, eliminarCliente } from '../../Servicios/servicioClientes'

const CONFIG = {
  titulo: 'Clientes',
  subtitulo: 'Empresas y personas para las que se ejecutan los proyectos',
  singular: 'cliente',
  campos: [
    { clave: 'nombre', etiqueta: 'Nombre o razón social', obligatorio: true },
    { clave: 'documento', etiqueta: 'NIT / Documento' },
    { clave: 'contacto', etiqueta: 'Persona de contacto' },
    { clave: 'correo', etiqueta: 'Correo', tipo: 'email' },
    { clave: 'telefono', etiqueta: 'Teléfono' },
    { clave: 'idEstadoCliente', etiqueta: 'Estado', tipo: 'lista', obligatorio: true, opciones: () => obtenerCatalogo('estadosCliente') },
  ],
  columnas: [
    { etiqueta: 'Cliente', valor: (r) => <strong>{r.nombre}</strong> },
    { etiqueta: 'NIT / Documento', valor: (r) => r.documento },
    { etiqueta: 'Contacto', valor: (r) => `${r.contacto || '-'} · ${r.correo || ''}` },
    { etiqueta: 'Teléfono', valor: (r) => r.telefono },
    { etiqueta: 'Estado', valor: (r) => <span className={`status ${r.esActivo ? 'active' : 'pending'}`}>{r.nombreEstado}</span> },
  ],
  servicio: {
    obtener: obtenerClientes,
    crear: crearCliente,
    actualizar: (registro, datos) => actualizarCliente(registro.id, datos),
    eliminar: (registro) => eliminarCliente(registro.id),
  },
}

export default function Clientes() {
  return <CatalogoCrud config={CONFIG} />
}
