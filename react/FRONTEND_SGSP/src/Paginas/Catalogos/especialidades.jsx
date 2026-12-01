import CatalogoCrud from '../../Componentes/ui/catalogoCrud'

const CONFIG = {
  catalogo: 'especialidades',
  titulo: 'Especialidades',
  subtitulo: 'Especialidades de los usuarios',
  singular: 'especialidad',
  campos: [
    { clave: 'nombre', etiqueta: 'Nombre', obligatorio: true },
    { clave: 'descripcion', etiqueta: 'Descripción', tipo: 'texto-largo', ancho: 'completo' },
  ],
}

export default function Especialidades({ sinEncabezado, arriba }) {
  return <CatalogoCrud config={CONFIG} sinEncabezado={sinEncabezado} arriba={arriba} />
}



