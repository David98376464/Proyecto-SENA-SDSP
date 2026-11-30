import CatalogoCrud from '../../Componentes/ui/catalogoCrud'

const CONFIG = {
  catalogo: 'estadosCliente',
  titulo: 'Estados de cliente',
  subtitulo: 'Estados que puede tener un cliente',
  singular: 'estado de cliente',
  campos: [
    { clave: 'nombre', etiqueta: 'Nombre', obligatorio: true },
    { clave: 'descripcion', etiqueta: 'Descripción', tipo: 'texto-largo', ancho: 'completo' },
  ],
}

export default function EstadoCliente({ sinEncabezado, arriba }) {
  return <CatalogoCrud config={CONFIG} sinEncabezado={sinEncabezado} arriba={arriba} />
}
