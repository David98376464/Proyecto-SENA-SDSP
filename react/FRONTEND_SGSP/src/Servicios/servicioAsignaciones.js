import {
    dbAsignaciones,
    dbUsuarios,
    dbProyectos,
    dbRoles,
    dbEspecialidades,
    generarSiguienteId,
    obtenerFechaHoy
} from "./almacenMemoria";

/**
 * Enriquecimiento interno de una asignación con datos legibles del usuario
 * asignado (nombre, correo, rol y especialidad) y del proyecto.
 * Nunca incluye la contraseña del usuario.
 *
 * @param {Object} asignacion - Registro crudo de dbAsignaciones.
 * @returns {Object} Asignación formateada para tablas y listas de personal.
 */
const formatearAsignacion = (asignacion) => {
    const usuario = dbUsuarios.find((u) => u.id === asignacion.usuarioId);
    const proyecto = dbProyectos.find((p) => p.id === asignacion.proyectoId);
    const rol = usuario ? dbRoles.find((r) => r.id === usuario.rolId) : null;
    const especialidad = usuario ? dbEspecialidades.find((e) => e.id === usuario.especialidadId) : null;

    return {
        ...asignacion,
        nombreUsuario: usuario ? usuario.nombre : "Usuario desconocido",
        correoUsuario: usuario ? usuario.correo : "",
        nombreRol: rol ? rol.nombre : "Sin rol",
        nombreEspecialidad: especialidad ? especialidad.nombre : "General",
        nombreProyecto: proyecto ? proyecto.nombre : "Sin proyecto"
    };
};

/**
 * Retorna todas las asignaciones (usuario <-> proyecto) del sistema.
 *
 * @returns {Array<Object>} Asignaciones enriquecidas.
 */
export const obtenerAsignaciones = () => {
    return dbAsignaciones.map((asignacion) => formatearAsignacion(asignacion));
};

/**
 * Retorna el personal asignado a un proyecto (una asignación por cada persona).
 *
 * @param {string} proyectoId - ID del proyecto (ej. "pro_1").
 * @returns {Array<Object>} Asignaciones del proyecto, con los datos de cada persona.
 */
export const obtenerAsignacionesPorProyecto = (proyectoId) => {
    return dbAsignaciones
        .filter((a) => a.proyectoId === proyectoId)
        .map((asignacion) => formatearAsignacion(asignacion));
};

/**
 * Retorna los proyectos en los que está asignado un usuario.
 *
 * @param {string} usuarioId - ID del usuario (ej. "Usr_3").
 * @returns {Array<Object>} Asignaciones del usuario, con el nombre de cada proyecto.
 */
export const obtenerAsignacionesPorUsuario = (usuarioId) => {
    return dbAsignaciones
        .filter((a) => a.usuarioId === usuarioId)
        .map((asignacion) => formatearAsignacion(asignacion));
};

/**
 * Asigna un usuario a un proyecto con la fecha de hoy como fecha de inicio.
 *
 * Funcionamiento:
 * 1. Verifica que se enviaron el usuario y el proyecto.
 * 2. Verifica que ambos existan.
 * 3. Verifica que el usuario no esté ya asignado a ese proyecto.
 * 4. Crea la asignación con un ID nuevo y la fecha de hoy.
 *
 * @param {string} usuarioId - ID del usuario que se asigna (ej. "Usr_3").
 * @param {string} proyectoId - ID del proyecto (ej. "pro_1").
 * @returns {Object} Resultado { exito, asignacion, mensaje }.
 */
export const asignarUsuarioAProyecto = (usuarioId, proyectoId) => {
    if (!usuarioId || !proyectoId) {
        return {
            exito: false,
            asignacion: null,
            mensaje: "El usuario y el proyecto son obligatorios."
        };
    }

    if (!dbUsuarios.some((u) => u.id === usuarioId)) {
        return {
            exito: false,
            asignacion: null,
            mensaje: "El usuario no existe."
        };
    }

    if (!dbProyectos.some((p) => p.id === proyectoId)) {
        return {
            exito: false,
            asignacion: null,
            mensaje: "El proyecto no existe."
        };
    }

    const yaAsignado = dbAsignaciones.some(
        (a) => a.usuarioId === usuarioId && a.proyectoId === proyectoId
    );
    if (yaAsignado) {
        return {
            exito: false,
            asignacion: null,
            mensaje: "El usuario ya está asignado a este proyecto."
        };
    }

    const nuevaAsignacion = {
        id: generarSiguienteId(dbAsignaciones, "asi"),
        usuarioId: usuarioId,
        proyectoId: proyectoId,
        fechaInicio: obtenerFechaHoy()
    };

    dbAsignaciones.push(nuevaAsignacion);

    return {
        exito: true,
        asignacion: formatearAsignacion(nuevaAsignacion),
        mensaje: "Usuario asignado al proyecto correctamente."
    };
};

/**
 * Quita a un usuario de un proyecto (elimina la asignación).
 *
 * @param {string} usuarioId - ID del usuario que se quita.
 * @param {string} proyectoId - ID del proyecto.
 * @returns {Object} Resultado { exito, mensaje }.
 */
export const quitarUsuarioDeProyecto = (usuarioId, proyectoId) => {
    const indice = dbAsignaciones.findIndex(
        (a) => a.usuarioId === usuarioId && a.proyectoId === proyectoId
    );
    if (indice === -1) {
        return {
            exito: false,
            mensaje: "El usuario no está asignado a este proyecto."
        };
    }

    dbAsignaciones.splice(indice, 1);

    return {
        exito: true,
        mensaje: "Usuario quitado del proyecto correctamente."
    };
};