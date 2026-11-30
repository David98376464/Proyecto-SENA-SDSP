export const CATEGORIAS_INCIDENCIA = ['Materiales', 'Seguridad', 'Calidad', 'Personal', 'Avance', 'Instalación', 'Equipos']
export const PRIORIDADES = ['Alta', 'Media', 'Baja']
export const ESTADOS_HERRAMIENTA = ['Disponible', 'En uso', 'En mantenimiento']
export const ESTADOS_INCIDENCIA = ['Pendiente', 'En revisión', 'Resuelta']

export function obtenerFechaHoy() {
    const hoy = new Date()
    const anio = hoy.getFullYear()
    const mes = String(hoy.getMonth() + 1).padStart(2, '0')
    const dia = String(hoy.getDate()).padStart(2, '0')
    return anio + '-' + mes + '-' + dia
}

export function formatearFecha(fechaIso) {
    if (!fechaIso) return '-'
    const partes = fechaIso.split('-')
    return partes[2] + '/' + partes[1] + '/' + partes[0]
}

export function obtenerIniciales(nombre) {
    if (!nombre) return ''
    const palabras = nombre.split(' ')
    let iniciales = ''
    for (let i = 0; i < palabras.length && iniciales.length < 2; i++) {
        if (palabras[i] !== '') {
            iniciales = iniciales + palabras[i][0].toUpperCase()
        }
    }
    return iniciales
}

export function claseEstado(nombreEstado) {
    const texto = String(nombreEstado || '').toLowerCase()
    if (texto.includes('complet')) return 'completed'
    if (texto.includes('progreso') || texto.includes('activo') || texto.includes('disponible')) return 'active'
    return 'pending'
}

export function confirmar(mensaje) {
    return window.confirm(mensaje)
}

export function diasRestantes(fechaIso) {
    if (!fechaIso) return 0
    const diferencia = new Date(fechaIso).getTime() - Date.now()
    return Math.max(0, Math.ceil(diferencia / 86400000))
}

export function contieneTexto(texto, busqueda) {
    return texto.toLowerCase().includes(busqueda.toLowerCase().trim())
}

export function fechaCorta(fechaIso) {
    const meses = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
    const partes = fechaIso.split('-')
    return partes[2] + ' ' + meses[Number(partes[1]) - 1]
}
