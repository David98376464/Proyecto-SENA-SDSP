import {
    dbIncidencias,
    dbProyectos,
    dbUsuarios,
    dbEstadoIncidencias,
    PRIORIDADES,
    generarSiguienteId,
    obtenerFechaHoy
} from "./almacenMemoria";

/**
 * Enriquecimiento interno de una incidencia con el nombre del proyecto,
 * del usuario que realizó el reporte y de su estado actual.
 *
 * @param {Object} incidencia - Registro crudo de dbIncidencias.
 * @returns {Object} Incidencia formateada.
 */
const formatearIncidencia = (incidencia) => {
    const proyecto = dbProyectos.find((p) => p.id === incidencia.proyectoId);
    const usuario = dbUsuarios.find((u) => u.id === incidencia.usuarioId);
    const estado = dbEstadoIncidencias.find((e) => e.id === incidencia.estadoId);

    return {
        ...incidencia,
        nombreProyecto: proyecto ? proyecto.nombre : "Sin proyecto",
        nombreUsuario: usuario ? usuario.nombre : "Usuario desconocido",
        nombreEstado: estado ? estado.nombre : "Sin estado"
    };
};

/**
 * Retorna todas las incidencias registradas en el sistema.
 *
 * @returns {Array<Object>} Incidencias enriquecidas.
 */
export const obtenerIncidencias = () => {
    return dbIncidencias.map((inc) => formatearIncidencia(inc));
};

/**
 * Retorna las incidencias asociadas a un proyecto específico.
 *
 * @param {string} proyectoId - ID del proyecto.
 * @returns {Array<Object>} Incidencias del proyecto.
 */
export const obtenerIncidenciasPorProyecto = (proyectoId) => {
    return dbIncidencias
        .filter((inc) => inc.proyectoId === proyectoId)
        .map((inc) => formatearIncidencia(inc));
};

/**
 * Registra una nueva incidencia validando que el usuario que reporta exista.
 * Cualquier rol puede registrar incidencias: qué roles pueden hacerlo en la
 * interfaz se controla en Permisos.js, no en este servicio.
 * La prioridad es opcional ("Media" por defecto) y debe ser Alta, Media o Baja.
 * El estado es opcional: si no se envía queda Pendiente ("EstInc_1").
 *
 * @param {Object} datos - Objeto con { titulo, descripcion, proyectoId, usuarioId, prioridad, estadoId }.
 * @returns {Object} Resultado { exito, incidencia, mensaje }.
 */
export const crearIncidencia = (datos) => {
    const tituloLimpio = datos.titulo ? datos.titulo.trim() : "";

    if (!tituloLimpio || !datos.proyectoId || !datos.usuarioId) {
        return {
            exito: false,
            incidencia: null,
            mensaje: "El título, el proyecto y el usuario que reporta son obligatorios."
        };
    }

    const usuarioReporta = dbUsuarios.find((u) => u.id === datos.usuarioId);
    if (!usuarioReporta) {
        return {
            exito: false,
            incidencia: null,
            mensaje: "El usuario que intenta registrar la incidencia no existe."
        };
    }

    // Si no se envía prioridad se usa "Media"; si se envía debe ser una de las permitidas
    const prioridad = datos.prioridad || "Media";
    if (!PRIORIDADES.includes(prioridad)) {
        return {
            exito: false,
            incidencia: null,
            mensaje: "La prioridad debe ser Alta, Media o Baja."
        };
    }

    // Si no se envía estado se usa Pendiente ("EstInc_1"); si se envía debe existir en el catálogo
    const estadoId = datos.estadoId || "EstInc_1";
    if (!dbEstadoIncidencias.some((e) => e.id === estadoId)) {
        return {
            exito: false,
            incidencia: null,
            mensaje: "El estado indicado no existe."
        };
    }

    const nuevaIncidencia = {
        id: generarSiguienteId(dbIncidencias, "inc"),
        titulo: tituloLimpio,
        descripcion: datos.descripcion ? datos.descripcion.trim() : "",
        fecha: obtenerFechaHoy(),
        prioridad: prioridad,
        estadoId: estadoId,
        proyectoId: datos.proyectoId,
        usuarioId: datos.usuarioId
    };

    dbIncidencias.push(nuevaIncidencia);

    return {
        exito: true,
        incidencia: formatearIncidencia(nuevaIncidencia),
        mensaje: "Incidencia registrada correctamente."
    };
};

/**
 * Actualiza el título, la descripción, el proyecto, la prioridad o el estado de una incidencia existente.
 *
 * @param {string} id - Identificador de la incidencia (ej. "inc_1").
 * @param {Object} datos - Campos modificados.
 * @returns {Object} Resultado { exito, incidencia, mensaje }.
 */
export const actualizarIncidencia = (id, datos) => {
    const indice = dbIncidencias.findIndex((inc) => inc.id === id);
    if (indice === -1) {
        return {
            exito: false,
            incidencia: null,
            mensaje: "Incidencia no encontrada."
        };
    }

    // Si se envía una prioridad nueva debe ser válida
    if (datos.prioridad !== undefined && !PRIORIDADES.includes(datos.prioridad)) {
        return {
            exito: false,
            incidencia: null,
            mensaje: "La prioridad debe ser Alta, Media o Baja."
        };
    }

    // Si se envía un estado nuevo debe existir en el catálogo
    if (datos.estadoId !== undefined && !dbEstadoIncidencias.some((e) => e.id === datos.estadoId)) {
        return {
            exito: false,
            incidencia: null,
            mensaje: "El estado indicado no existe."
        };
    }

    const actual = dbIncidencias[indice];

    dbIncidencias[indice] = {
        ...actual,
        titulo: datos.titulo !== undefined ? datos.titulo.trim() : actual.titulo,
        descripcion: datos.descripcion !== undefined ? datos.descripcion.trim() : actual.descripcion,
        proyectoId: datos.proyectoId !== undefined ? datos.proyectoId : actual.proyectoId,
        prioridad: datos.prioridad !== undefined ? datos.prioridad : actual.prioridad,
        estadoId: datos.estadoId !== undefined ? datos.estadoId : actual.estadoId
    };

    return {
        exito: true,
        incidencia: formatearIncidencia(dbIncidencias[indice]),
        mensaje: "Incidencia actualizada correctamente."
    };
};

/**
 * Elimina una incidencia de la colección en memoria.
 *
 * @param {string} id - Identificador de la incidencia.
 * @returns {Object} Resultado { exito, mensaje }.
 */
export const eliminarIncidencia = (id) => {
    const indice = dbIncidencias.findIndex((inc) => inc.id === id);
    if (indice === -1) {
        return {
            exito: false,
            mensaje: "Incidencia no encontrada."
        };
    }

    dbIncidencias.splice(indice, 1);

    return {
        exito: true,
        mensaje: "Incidencia eliminada correctamente."
    };
};