import {
    dbRoles,
    dbEspecialidades,
    dbEstadoUsuarios,
    dbEstadoClientes,
    dbEstadoProyectos,
    dbEstadoTareas,
    dbUnidades,
    generarSiguienteId
} from "./almacenMemoria";

/**
 * Mapa interno que vincula cada clave de catálogo con su colección en memoria
 * y el prefijo exacto de sus identificadores.
 */
const MAPA_CATALOGOS = {
    roles: { coleccion: dbRoles, prefijo: "Rol" },
    especialidades: { coleccion: dbEspecialidades, prefijo: "Esp" },
    estadoUsuarios: { coleccion: dbEstadoUsuarios, prefijo: "EstUsr" },
    estadoClientes: { coleccion: dbEstadoClientes, prefijo: "estCli" },
    estadoProyectos: { coleccion: dbEstadoProyectos, prefijo: "EstPro" },
    estadoTareas: { coleccion: dbEstadoTareas, prefijo: "EstTar" },
    unidades: { coleccion: dbUnidades, prefijo: "Um" }
};

/**
 * Retorna una copia de todos los registros de un catálogo específico.
 *
 * @param {string} tipo - Clave del catálogo ("roles", "especialidades", "estadoUsuarios", etc.).
 * @returns {Array<Object>} Lista de registros del catálogo.
 */
export const obtenerCatalogo = (tipo) => {
    const config = MAPA_CATALOGOS[tipo];
    if (!config) {
        return [];
    }
    return [...config.coleccion];
};

/**
 * Crea un nuevo registro dentro del catálogo indicado validando que no se repita el nombre.
 *
 * @param {string} tipo - Clave del catálogo a modificar.
 * @param {Object} datos - Objeto con { nombre, descripcion }.
 * @returns {Object} Resultado { exito, registro, mensaje }.
 */
export const crearRegistroCatalogo = (tipo, datos) => {
    const config = MAPA_CATALOGOS[tipo];
    if (!config) {
        return { exito: false, registro: null, mensaje: "Catálogo no válido." };
    }

    const nombreLimpio = datos.nombre ? datos.nombre.trim() : "";
    if (!nombreLimpio) {
        return { exito: false, registro: null, mensaje: "El nombre es obligatorio." };
    }

    const existe = config.coleccion.some(
        (item) => item.nombre.toLowerCase() === nombreLimpio.toLowerCase()
    );
    if (existe) {
        return { exito: false, registro: null, mensaje: "Ya existe un registro con ese nombre." };
    }

    const nuevoRegistro = {
        id: generarSiguienteId(config.coleccion, config.prefijo),
        nombre: nombreLimpio,
        descripcion: datos.descripcion ? datos.descripcion.trim() : ""
    };

    config.coleccion.push(nuevoRegistro);

    return {
        exito: true,
        registro: nuevoRegistro,
        mensaje: "Registro creado correctamente."
    };
};

/**
 * Actualiza el nombre y la descripción de un elemento existente en un catálogo.
 *
 * @param {string} tipo - Clave del catálogo.
 * @param {string} id - Identificador del registro a editar.
 * @param {Object} datos - Nuevos valores { nombre, descripcion }.
 * @returns {Object} Resultado { exito, registro, mensaje }.
 */
export const actualizarRegistroCatalogo = (tipo, id, datos) => {
    const config = MAPA_CATALOGOS[tipo];
    if (!config) {
        return { exito: false, registro: null, mensaje: "Catálogo no válido." };
    }

    const indice = config.coleccion.findIndex((item) => item.id === id);
    if (indice === -1) {
        return { exito: false, registro: null, mensaje: "Registro no encontrado." };
    }

    const nombreLimpio = datos.nombre ? datos.nombre.trim() : "";
    if (!nombreLimpio) {
        return { exito: false, registro: null, mensaje: "El nombre es obligatorio." };
    }

    config.coleccion[indice] = {
        ...config.coleccion[indice],
        nombre: nombreLimpio,
        descripcion: datos.descripcion !== undefined ? datos.descripcion.trim() : config.coleccion[indice].descripcion
    };

    return {
        exito: true,
        registro: config.coleccion[indice],
        mensaje: "Registro actualizado correctamente."
    };
};

/**
 * Elimina un registro de un catálogo por su identificador.
 *
 * @param {string} tipo - Clave del catálogo.
 * @param {string} id - Identificador del registro a eliminar.
 * @returns {Object} Resultado { exito, mensaje }.
 */
export const eliminarRegistroCatalogo = (tipo, id) => {
    const config = MAPA_CATALOGOS[tipo];
    if (!config) {
        return { exito: false, mensaje: "Catálogo no válido." };
    }

    const indice = config.coleccion.findIndex((item) => item.id === id);
    if (indice === -1) {
        return { exito: false, mensaje: "Registro no encontrado." };
    }

    config.coleccion.splice(indice, 1);

    return {
        exito: true,
        mensaje: "Registro eliminado correctamente."
    };
};