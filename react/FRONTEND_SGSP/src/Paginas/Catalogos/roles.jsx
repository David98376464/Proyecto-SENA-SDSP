import CatalogoCrud from '../../Componentes/ui/catalogoCrud'

const CONFIG = {
  catalogo: 'roles',
  titulo: 'Roles',
  subtitulo: 'Roles que se pueden asignar a los usuarios',
  singular: 'rol',
  campos: [
    { clave: 'nombre', etiqueta: 'Nombre', obligatorio: true },
    { clave: 'descripcion', etiqueta: 'Descripción', tipo: 'texto-largo', ancho: 'completo' },
  ],
}

export default function Roles({ sinEncabezado, arriba }) {
  return <CatalogoCrud config={CONFIG} sinEncabezado={sinEncabezado} arriba={arriba} />
}
