export const ROLES_BASE = {
    ADMINISTRADOR: 'Administrador',
    SUPERVISOR: 'Supervisor',
    EMPLEADO: 'Empleado'
}

export const RUTA_BASE = {
    Administrador: '/admin',
    Supervisor: '/supervisor',
    Empleado: '/empleado'
}

export const MENUS = {
    Administrador: [
        { titulo: 'PRINCIPAL', opciones: [{ ruta: 'dashboard', icono: '🏠', texto: 'Dashboard' }] },
        {
            titulo: 'GESTIÓN',
            opciones: [
                { ruta: 'proyectos', icono: '📁', texto: 'Proyectos' },
                { ruta: 'empleados', icono: '👥', texto: 'Empleados' },
                { ruta: 'tareas', icono: '✅', texto: 'Tareas' },
                { ruta: 'materiales', icono: '📦', texto: 'Materiales' },
                { ruta: 'herramientas', icono: '🔧', texto: 'Herramientas' },
                { ruta: 'incidencias', icono: '⚠️', texto: 'Incidencias' }
            ]
        },
        {
            titulo: 'CATÁLOGOS',
            opciones: [
                { ruta: 'clientes', icono: '🏢', texto: 'Clientes' },
                { ruta: 'roles', icono: '🛡️', texto: 'Roles' },
                { ruta: 'especialidades', icono: '🎓', texto: 'Especialidades' },
                { ruta: 'estados', icono: '🏷️', texto: 'Estados' },
                { ruta: 'unidades', icono: '📏', texto: 'Unidades de medida' },
                { ruta: 'tipos-movimiento', icono: '🧾', texto: 'Tipos de movimiento' },
                { ruta: 'movimientos', icono: '🔄', texto: 'Movimientos' }
            ]
        },
        {
            titulo: 'INFORMACIÓN',
            opciones: [
                { ruta: 'reportes', icono: '📊', texto: 'Reportes' },
                { ruta: 'configuracion', icono: '⚙️', texto: 'Configuración' }
            ]
        }
    ],
    Supervisor: [
        { titulo: 'PRINCIPAL', opciones: [{ ruta: 'dashboard', icono: '🏠', texto: 'Dashboard' }] },
        {
            titulo: 'GESTIÓN',
            opciones: [
                { ruta: 'proyectos', icono: '📁', texto: 'Proyectos' },
                { ruta: 'materiales', icono: '📦', texto: 'Materiales' },
                { ruta: 'tareas', icono: '✅', texto: 'Tareas' }
            ]
        },
        {
            titulo: 'SEGUIMIENTO',
            opciones: [
                { ruta: 'incidencias', icono: '⚠️', texto: 'Incidencias' },
                { ruta: 'avances', icono: '📈', texto: 'Avance de proyectos' },
                { ruta: 'reportes', icono: '📊', texto: 'Reportes' },
                { ruta: 'gantt', icono: '🗓️', texto: 'Diagrama de Gantt' }
            ]
        },
        { titulo: 'OTROS', opciones: [{ ruta: 'configuracion', icono: '⚙️', texto: 'Configuración' }] }
    ],
    Empleado: {
        principal: [
            { ruta: 'dashboard', icono: '🏠', texto: 'Inicio' },
            { ruta: 'proyectos', icono: '📁', texto: 'Mis proyectos' },
            { ruta: 'tareas', icono: '✅', texto: 'Mis tareas' },
            { ruta: 'materiales', icono: '📦', texto: 'Materiales' },
            { ruta: 'avances', icono: '📈', texto: 'Mis avances' }
        ],
        inferior: [{ ruta: 'perfil', icono: '⚙️', texto: 'Configuración' }]
    }
}

const TODO = ['ver', 'crear', 'editar', 'eliminar']

export const PERMISOS = {
    Administrador: {
        proyecto: TODO, tarea: TODO, usuario: TODO, cliente: TODO, consumible: TODO,
        herramienta: TODO, incidencia: TODO, catalogo: TODO, movimiento: TODO,
        reporte: ['ver'], configuracion: ['ver', 'editar']
    },
    Supervisor: {
        proyecto: ['ver', 'editar'], tarea: TODO, usuario: ['ver'], cliente: ['ver'],
        consumible: ['ver', 'crear', 'editar'], herramienta: ['ver', 'crear', 'editar'],
        incidencia: TODO, catalogo: ['ver'], movimiento: ['ver', 'crear'],
        reporte: ['ver'], configuracion: ['ver', 'editar']
    },
    Empleado: {
        proyecto: ['ver'], tarea: ['ver', 'editar'], usuario: ['ver'], cliente: [],
        consumible: ['ver'], herramienta: ['ver'], incidencia: ['ver', 'crear'],
        catalogo: [], movimiento: ['ver'], reporte: [], configuracion: ['ver', 'editar']
    }
}

export function tienePermiso(rol, modulo, accion) {
    const permisosDelRol = PERMISOS[rol]
    if (!permisosDelRol || !permisosDelRol[modulo]) return false
    return permisosDelRol[modulo].includes(accion)
}
