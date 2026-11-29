import {
    dbTareas,
    dbProyectos,
    dbUsuarios,
    dbEstadoTareas,
    PRIORIDADES,
    generarSiguienteId,
    obtenerFechaHoy
} from "./almacenMemoria";

/**
 * Enriquecimiento interno de una tarea con los nombres del proyecto,
 * empleado responsable y estado.
 *
 * @param {Object} tarea - Registro crudo de dbTareas.
 * @returns {Object} Tarea formateada.
 */
const formatearTarea = (tarea) => {
    const proyecto = dbProyectos.find((p) => p.id === tarea.proyectoId);
    const empleado = dbUsuarios.find((u) => u.id === tarea.empleadoId);
    const estado = dbEstadoTareas.find((est) => est.id === tarea.estadoId);

    return {
        ...tarea,
        nombreProyecto: proyecto ? proyecto.nombre : "Sin proyecto",
        nombreEmpleado: empleado ? empleado.nombre : "Sin asignar",
        nombreEstado: estado ? estado.nombre : "Sin estado"
    };
};

/**
 * Retorna todas las tareas registradas.
 *
 * @returns {Array<Object>} Lista de tareas enriquecidas.
 */
export const obtenerTareas = () => {
    return dbTareas.map((tarea) => formatearTarea(tarea));
};

/**
 * Filtra las tareas pertenecientes a un proyecto específico.
 *
 * @param {string} proyectoId - ID del proyecto (ej. "pro_1").
 * @returns {Array<Object>} Tareas del proyecto.
 */
export const obtenerTareasPorProyecto = (proyectoId) => {
    return dbTareas
        .filter((t) => t.proyectoId === proyectoId)
        .map((tarea) => formatearTarea(tarea));
};

/**
 * Filtra las tareas asignadas a un empleado específico.
 *
 * @param {string} empleadoId - ID del empleado (ej. "Usr_3").
 * @returns {Array<Object>} Tareas del empleado.
 */
export const obtenerTareasPorEmpleado = (empleadoId) => {
    return dbTareas
        .filter((t) => t.empleadoId === empleadoId)
        .map((tarea) => formatearTarea(tarea));
};

/**
 * Crea una nueva tarea con fecha de creación automática y estado inicial Pendiente ("EstTar_3").
 * El empleado responsable es opcional: si no se envía, la tarea queda "Sin asignar"
 * y se puede asignar después con actualizarTarea. La prioridad es opcional ("Media" por defecto).
 *
 * @param {Object} datos - Datos de la tarea { nombre, descripcion, proyectoId, empleadoId, prioridad, estadoId }.
 * @returns {Object} Resultado { exito, tarea, mensaje }.
 */
export const crearTarea = (datos) => {
    const nombreLimpio = datos.nombre ? datos.nombre.trim() : "";

    if (!nombreLimpio || !datos.proyectoId) {
        return {
            exito: false,
            tarea: null,
            mensaje: "El nombre de la tarea y el proyecto son obligatorios."
        };
    }

    // Si se indicó un responsable, debe existir
    if (datos.empleadoId && !dbUsuarios.some((u) => u.id === datos.empleadoId)) {
        return {
            exito: false,
            tarea: null,
            mensaje: "El empleado indicado no existe."
        };
    }

    // Si no se envía prioridad se usa "Media"; si se envía debe ser una de las permitidas
    const prioridad = datos.prioridad || "Media";
    if (!PRIORIDADES.includes(prioridad)) {
        return {
            exito: false,
            tarea: null,
            mensaje: "La prioridad debe ser Alta, Media o Baja."
        };
    }

    const estadoInicial = datos.estadoId || "EstTar_3";

    const nuevaTarea = {
        id: generarSiguienteId(dbTareas, "tar"),
        nombre: nombreLimpio,
        descripcion: datos.descripcion ? datos.descripcion.trim() : "",
        fechaCreacion: obtenerFechaHoy(),
        fechaFinalizacion: estadoInicial === "EstTar_1" ? obtenerFechaHoy() : "",
        proyectoId: datos.proyectoId,
        empleadoId: datos.empleadoId || "",
        prioridad: prioridad,
        estadoId: estadoInicial
    };

    dbTareas.push(nuevaTarea);

    return {
        exito: true,
        tarea: formatearTarea(nuevaTarea),
        mensaje: "Tarea creada correctamente."
    };
};

/**
 * Actualiza una tarea existente y gestiona automáticamente fechaFinalizacion
 * según si pasa a Completada ("EstTar_1") o regresa a otro estado.
 * Para quitar el responsable de una tarea se envía empleadoId: "".
 *
 * @param {string} id - Identificador de la tarea (ej. "tar_1").
 * @param {Object} datos - Campos actualizados.
 * @returns {Object} Resultado { exito, tarea, mensaje }.
 */
export const actualizarTarea = (id, datos) => {
    const indice = dbTareas.findIndex((t) => t.id === id);
    if (indice === -1) {
        return {
            exito: false,
            tarea: null,
            mensaje: "Tarea no encontrada."
        };
    }

    // Si se envía un responsable nuevo (que no sea vacío) debe existir
    if (datos.empleadoId && !dbUsuarios.some((u) => u.id === datos.empleadoId)) {
        return {
            exito: false,
            tarea: null,
            mensaje: "El empleado indicado no existe."
        };
    }

    // Si se envía una prioridad nueva debe ser válida
    if (datos.prioridad !== undefined && !PRIORIDADES.includes(datos.prioridad)) {
        return {
            exito: false,
            tarea: null,
            mensaje: "La prioridad debe ser Alta, Media o Baja."
        };
    }

    const actual = dbTareas[indice];
    const nuevoEstadoId = datos.estadoId !== undefined ? datos.estadoId : actual.estadoId;

    let nuevaFechaFinalizacion = actual.fechaFinalizacion;
    if (nuevoEstadoId === "EstTar_1" && actual.estadoId !== "EstTar_1") {
        nuevaFechaFinalizacion = obtenerFechaHoy();
    } else if (nuevoEstadoId !== "EstTar_1") {
        nuevaFechaFinalizacion = "";
    }

    dbTareas[indice] = {
        ...actual,
        nombre: datos.nombre !== undefined ? datos.nombre.trim() : actual.nombre,
        descripcion: datos.descripcion !== undefined ? datos.descripcion.trim() : actual.descripcion,
        fechaFinalizacion: nuevaFechaFinalizacion,
        proyectoId: datos.proyectoId !== undefined ? datos.proyectoId : actual.proyectoId,
        empleadoId: datos.empleadoId !== undefined ? datos.empleadoId : actual.empleadoId,
        prioridad: datos.prioridad !== undefined ? datos.prioridad : actual.prioridad,
        estadoId: nuevoEstadoId
    };

    return {
        exito: true,
        tarea: formatearTarea(dbTareas[indice]),
        mensaje: "Tarea actualizada correctamente."
    };
};

/**
 * Elimina una tarea de la colección en memoria.
 *
 * @param {string} id - Identificador de la tarea.
 * @returns {Object} Resultado { exito, mensaje }.
 */
export const eliminarTarea = (id) => {
    const indice = dbTareas.findIndex((t) => t.id === id);
    if (indice === -1) {
        return {
            exito: false,
            mensaje: "Tarea no encontrada."
        };
    }

    dbTareas.splice(indice, 1);

    return {
        exito: true,
        mensaje: "Tarea eliminada correctamente."
    };
};