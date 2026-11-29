/**
 * Almacén de datos en memoria RAM del sistema.
 * Inicializa copias editables a partir de datosIniciales.js para simular
 * las tablas de la base de datos durante la sesión activa del navegador.
 *
 * Los datos viven en variables de este módulo: se conservan mientras la página
 * no se recargue (por ejemplo, al cerrar sesión y entrar con otro rol) y vuelven
 * a los datos iniciales cuando se recarga el navegador (F5).
 *
 * Regla importante: las listas (dbUsuarios, dbProyectos, etc.) nunca se reemplazan
 * por una lista nueva; solo se modifican con push, splice o asignando por posición.
 * Así todos los servicios que las importan siguen viendo los mismos datos.
 */

import{
    rolesIniciales,
    especialidadesIniciales,
    estadosUsuarioIniciales,
    estadoClientesIniciales,
    estadoProyectosIniciales,
    estadoTareasIniciales,
    estadoIncidenciasIniciales,
    unidadMedidaInicial,
    usuariosIniciales,
    clientesIniciales,
    proyectosIniciales,
    tareasIniciales,
    consumiblesIniciales,
    incidenciasIniciales,
    tiposMovimientoIniciales,
    asignacionesIniciales,
    herramientasIniciales,
    movimientosIniciales

} from "../Datos/datosIniciales"

/**
 * Tablas de catálogos en memoria RAM.
 * Copias editables inicializadas a partir de datosIniciales.js.
 */

export let dbRoles = [...rolesIniciales];

export let dbEspecialidades = [...especialidadesIniciales];

export let dbEstadoUsuarios = [...estadosUsuarioIniciales];

export let dbEstadoClientes = [...estadoClientesIniciales];

export let dbEstadoProyectos = [...estadoProyectosIniciales];

export let dbEstadoTareas = [...estadoTareasIniciales];

export let dbEstadoIncidencias = [...estadoIncidenciasIniciales];


export let dbUnidades = [...unidadMedidaInicial];

export let dbTiposMovimiento = [...tiposMovimientoIniciales];


/**
 * Tablas de entidades principales en memoria RAM.
 * Copias editables inicializadas a partir de datosIniciales.js.
 */

export let dbUsuarios = [...usuariosIniciales];

export let dbClientes = [...clientesIniciales];

export let dbProyectos = [...proyectosIniciales];

export let dbTareas = [...tareasIniciales];

export let dbConsumibles = [...consumiblesIniciales];

export let dbIncidencias = [...incidenciasIniciales];

/**
 * Tablas de relaciones y registros de apoyo en memoria RAM.
 * - dbAsignaciones: relación N:M entre usuarios y proyectos (personal asignado).
 * - dbHerramientas: inventario de herramientas, cada una ubicada en un proyecto.
 * - dbMovimientos: entradas y salidas de consumibles (afectan la cantidad del consumible).
 */

export let dbAsignaciones = [...asignacionesIniciales];

export let dbHerramientas = [...herramientasIniciales];

export let dbMovimientos = [...movimientosIniciales];

/**
 * Papelera de proyectos (solo la usa el Administrador).
 * Cuando se elimina un proyecto no se pierde: se guarda aquí una entrada con el proyecto
 * y todo lo que dependía de él. Cada entrada tiene esta forma:
 * {
 *   id: "pap_1",
 *   fechaEliminacion: "2026-11-28",
 *   proyecto: {...},
 *   asignaciones: [...], tareas: [...], consumibles: [...],
 *   movimientos: [...], herramientas: [...], incidencias: [...]
 * }
 * Desde la papelera se puede restaurar el proyecto o eliminarlo definitivamente.
 */
export let dbPapelera = [];

/**
 * Valores permitidos para la prioridad de una tarea o de una incidencia.
 */
export const PRIORIDADES = ["Alta", "Media", "Baja"];

/**
 * Nombres de las colecciones que se guardan dentro de cada entrada de la papelera.
 * "proyectos" es especial: en la entrada es un solo objeto (entrada.proyecto), no una lista.
 */
const COLECCIONES_EN_PAPELERA = [
    "proyectos",
    "asignaciones",
    "tareas",
    "consumibles",
    "movimientos",
    "herramientas",
    "incidencias"
];

/**
 * Retorna todos los registros de un mismo tipo que están guardados en la papelera,
 * sumando los de todas las entradas.
 * Sirve para saber si algo sigue siendo usado por un proyecto eliminado
 * (por ejemplo, un cliente o una unidad de medida) antes de permitir borrarlo.
 *
 * Funcionamiento:
 * 1. Recorre cada entrada de dbPapelera.
 * 2. Si el tipo pedido es "proyectos" agrega entrada.proyecto (que es un solo objeto).
 * 3. Para los demás tipos agrega todos los elementos de la lista correspondiente de la entrada.
 *
 * @param {string} coleccion - Tipo de registro: "proyectos", "tareas", "consumibles", etc.
 * @returns {Array<Object>} Lista con los registros de ese tipo que hay en la papelera.
 */
export const obtenerRegistrosEnPapelera = (coleccion) => {
    const registros = [];

    dbPapelera.forEach((entrada) => {
        if (coleccion === "proyectos") {
            registros.push(entrada.proyecto);
        } else if (entrada[coleccion]) {
            registros.push(...entrada[coleccion]);
        }
    });

    return registros;
};

/**
 * Saca de una lista (en el mismo sitio) todos los registros que cumplan una condición
 * y los retorna. La lista original queda sin esos registros.
 *
 * Funcionamiento:
 * 1. Filtra los registros que cumplen la condición (esos son los que se retornan).
 * 2. Recorre la lista de atrás hacia adelante y elimina con splice los que cumplen la condición
 *    (se recorre al revés para que al borrar no se muevan las posiciones que faltan por revisar).
 *
 * @param {Array<Object>} coleccion - Lista en memoria de la que se sacan los registros.
 * @param {Function} condicion - Función que recibe un registro y retorna true si debe salir.
 * @returns {Array<Object>} Registros que fueron sacados de la lista.
 */
export const extraerRegistros = (coleccion, condicion) => {
    const extraidos = coleccion.filter(condicion);

    for (let i = coleccion.length - 1; i >= 0; i--) {
        if (condicion(coleccion[i])) {
            coleccion.splice(i, 1);
        }
    }

    return extraidos;
};


/**
 * Genera el siguiente identificador secuencial único para una colección en memoria.
 * Funcionamiento:
 * 1. Junta la lista recibida con los registros de la papelera que tengan el mismo prefijo
 *    (así un ID de un proyecto eliminado no se reutiliza y se puede restaurar sin duplicados).
 * 2. Si no hay ningún registro, retorna el primer ID (ej. "tar_1").
 * 3. Extrae la parte numérica de cada ID existente separando por "_" y obtiene el número mayor.
 * 4. Retorna el prefijo unido al número máximo + 1 (evita duplicados aunque se eliminen registros).
 *
 * @param {Array<Object>} coleccion - Lista actual en memoria.
 * @param {string} prefijo - Prefijo de la entidad (ej. "tar", "pro", "cli").
 * @returns {string} Nuevo identificador único (ej. "tar_4").
 */
export const generarSiguienteId = (coleccion, prefijo) => {
    // Registros de la papelera cuyo ID empieza por el mismo prefijo
    const enPapelera = COLECCIONES_EN_PAPELERA
        .flatMap((nombre) => obtenerRegistrosEnPapelera(nombre))
        .filter((item) => item.id.startsWith(prefijo + "_"));

    const todos = [...(coleccion || []), ...enPapelera];

    if (todos.length === 0) {
        return prefijo + "_1";
    }

    const numeros = todos.map((item) => {
        const partes = item.id.split("_");
        return parseInt(partes[1], 10) || 0;
    });

    const maximo = Math.max(...numeros);
    return prefijo + "_" + (maximo + 1);
};


/**
 * Retorna la fecha actual del sistema en formato YYYY-MM-DD (hora local).
 * Funcionamiento:
 * 1. Obtiene la fecha actual del navegador mediante new Date().
 * 2. Extrae el año, el mes (sumando 1 porque enero es 0) y el día, completando
 *    con un cero a la izquierda si tienen un solo dígito mediante padStart(2, "0").
 * 3. Une los valores con guiones para coincidir con el formato de datosIniciales.js.
 *
 * @returns {string} Fecha formateada (ej. "2026-11-18").
 */
export const obtenerFechaHoy = () => {
    const hoy = new Date();
    const anio = hoy.getFullYear();
    const mes = String(hoy.getMonth() + 1).padStart(2, "0");
    const dia = String(hoy.getDate()).padStart(2, "0");

    return anio + "-" + mes + "-" + dia;
};