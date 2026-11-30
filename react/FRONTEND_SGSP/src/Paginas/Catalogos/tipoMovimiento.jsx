import CatalogoCrud from '../../Componentes/ui/catalogoCrud'

const CONFIG = {
  catalogo: 'tiposMovimiento',
  titulo: 'Tipos de movimiento',
  subtitulo: 'Tipos que se pueden elegir al registrar un movimiento de material',
  singular: 'tipo de movimiento',
  campos: [
    { clave: 'nombre', etiqueta: 'Nombre', obligatorio: true },
    { clave: 'efecto', etiqueta: 'Efecto sobre el stock', tipo: 'enum', obligatorio: true, opciones: ['Suma', 'Resta'] },
    { clave: 'descripcion', etiqueta: 'Descripción', tipo: 'texto-largo', ancho: 'completo' },
  ],
  columnas: [
    { etiqueta: 'Tipo', valor: (r) => <strong>{r.nombre}</strong> },
    { etiqueta: 'Efecto sobre el stock', valor: (r) => <span className={`status ${r.efecto === 'Suma' ? 'active' : 'pending'}`}>{r.efecto}</span> },
    { etiqueta: 'Descripción', valor: (r) => r.descripcion },
  ],
}

export default function TipoMovimiento() {
  return <CatalogoCrud config={CONFIG} />
}
