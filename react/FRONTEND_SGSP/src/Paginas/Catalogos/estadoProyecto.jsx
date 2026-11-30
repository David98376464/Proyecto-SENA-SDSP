import CatalogoCrud from '../../Componentes/ui/catalogoCrud'

const CONFIG = {
  catalogo: 'estadosProyecto',
  titulo: 'Estados de proyecto',
  subtitulo: 'Estados que puede tener un proyecto',
  singular: 'estado de proyecto',
  campos: [
    { clave: 'nombre', etiqueta: 'Nombre', obligatorio: true },
    { clave: 'descripcion', etiqueta: 'Descripción', tipo: 'texto-largo', ancho: 'completo' },
  ],
}

export default function EstadoProyecto({ sinEncabezado, arriba }) {
  return <CatalogoCrud config={CONFIG} sinEncabezado={sinEncabezado} arriba={arriba} />
}
