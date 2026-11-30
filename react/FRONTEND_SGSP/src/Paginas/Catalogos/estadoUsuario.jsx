import CatalogoCrud from '../../Componentes/ui/catalogoCrud'

const CONFIG = {
  catalogo: 'estadosUsuario',
  titulo: 'Estados de usuario',
  subtitulo: 'Estados que puede tener un usuario',
  singular: 'estado de usuario',
  campos: [
    { clave: 'nombre', etiqueta: 'Nombre', obligatorio: true },
    { clave: 'descripcion', etiqueta: 'Descripción', tipo: 'texto-largo', ancho: 'completo' },
  ],
}

export default function EstadoUsuario({ sinEncabezado, arriba }) {
  return <CatalogoCrud config={CONFIG} sinEncabezado={sinEncabezado} arriba={arriba} />
}
