import {
    dbProyectos,
    dbClientes,
    dbUsuarios,
    dbEstadoProyectos,
    dbTareas,
    dbAsignaciones,
    dbConsumibles,
    dbMovimientos,
    dbHerramientas,
    dbIncidencias,
    dbPapelera,
    generarSiguienteId,
    extraerRegistros,
    obtenerFechaHoy
} from "./almacenMemoria";

/**
 * Calcula el porcentaje de avance de un proyecto según sus tareas completadas.
 * El avance NO se guarda en el proyecto: se calcula cada vez que se consulta,
 * así siempre está al día cuando se crea, edita o elimina una tarea.
 *
 * Funcionamiento:
 * 1. Toma las tareas del proyecto.
 * 2. Si no tiene tareas, el avance es 0.
 * 3. Cuenta las tareas Completadas ("EstTar_1") y calcula (completadas / total) * 100 redondeado.
 *    Ejemplo: 10 tareas y 6 completadas = 60.
 *
 * @param {string} proyectoId - ID del proyecto (ej. "pro_1").
 * @returns {number} Porcentaje de avance entre 0 y 100.
 */
const calcularAvance = (proyectoId) => {
    const tareas = dbTareas.filter((t) => t.proyectoId === proyectoId);

    if (tareas.length === 0) {
        return 0;
    }

    const completadas = tareas.filter((t) => t.estadoId === "EstTar_1").length;

    return Math.round((completadas / tareas.length) * 100);
};

/**
 * Enriquecimiento interno de un proyecto con los nombres legibles
 * de su cliente, supervisor y estado actual, y con su porcentaje de avance
 * (calculado con las tareas completadas).
 *
 * @param {Object} proyecto - Registro crudo de dbProyectos.
 * @returns {Object} Proyecto formateado para tablas y tarjetas.
 */
const formatearProyecto = (proyecto) => {
    const cliente = dbClientes.find((c) => c.id === proyecto.clienteId);
    const supervisor = dbUsuarios.find((u) => u.id === proyecto.supervisorId);
    const estado = dbEstadoProyectos.find((est) => est.id === proyecto.estadoId);

    return {
        ...proyecto,
        nombreCliente: cliente ? cliente.nombre : "Sin cliente",
        nombreSupervisor: supervisor ? supervisor.nombre : "Sin supervisor",
        nombreEstado: estado ? estado.nombre : "Sin estado",
        avance: calcularAvance(proyecto.id)
    };
};

/**
 * Retorna la lista completa de proyectos registrados.
 *
 * @returns {Array<Object>} Proyectos enriquecidos.
 */
export const obtenerProyectos = () => {
    return dbProyectos.map((proyecto) => formatearProyecto(proyecto));
};

/**
 * Retorna los proyectos asignados a un supervisor específico.
 *
 * @param {string} supervisorId - ID del usuario supervisor (ej. "Usr_2").
 * @returns {Array<Object>} Proyectos filtrados y enriquecidos.
 */
export const obtenerProyectosPorSupervisor = (supervisorId) => {
    return dbProyectos
        .filter((p) => p.supervisorId === supervisorId)
        .map((proyecto) => formatearProyecto(proyecto));
};

/**
 * Retorna un proyecto por su identificador, enriquecido (cliente, supervisor, estado y avance).
 *
 * @param {string} id - Identificador del proyecto (ej. "pro_1").
 * @returns {Object|null} Proyecto formateado o null si no existe.
 */
export const obtenerProyectoPorId = (id) => {
    const proyecto = dbProyectos.find((p) => p.id === id);

    return proyecto ? formatearProyecto(proyecto) : null;
};

/**
 * Retorna los proyectos que un usuario puede ver según su rol:
 * - Administrador ("Rol_1"): todos los proyectos.
 * - Supervisor ("Rol_2"): los proyectos que tiene a su cargo y aquellos en los que está asignado como personal.
 * - Empleado ("Rol_3"): solo los proyectos en los que está asignado.
 *
 * Funcionamiento:
 * 1. Busca el usuario; si no existe retorna una lista vacía.
 * 2. Según su rol filtra dbProyectos (usando dbAsignaciones para saber dónde está asignado).
 * 3. Retorna los proyectos enriquecidos.
 *
 * @param {string} usuarioId - ID del usuario (ej. "Usr_2").
 * @returns {Array<Object>} Proyectos visibles para ese usuario.
 */
export const obtenerProyectosVisiblesPara = (usuarioId) => {
    const usuario = dbUsuarios.find((u) => u.id === usuarioId);

    if (!usuario) {
        return [];
    }

    // IDs de los proyectos en los que el usuario está asignado como personal
    const idsAsignados = dbAsignaciones
        .filter((a) => a.usuarioId === usuarioId)
        .map((a) => a.proyectoId);

    let visibles = [];

    if (usuario.rolId === "Rol_1") {
        visibles = dbProyectos;
    } else if (usuario.rolId === "Rol_2") {
        visibles = dbProyectos.filter(
            (p) => p.supervisorId === usuarioId || idsAsignados.includes(p.id)
        );
    } else {
        visibles = dbProyectos.filter((p) => idsAsignados.includes(p.id));
    }

    return visibles.map((proyecto) => formatearProyecto(proyecto));
};

/**
 * Crea un nuevo proyecto en memoria.
 *
 * @param {Object} datos - Datos del proyecto a registrar.
 * @returns {Object} Resultado { exito, proyecto, mensaje }.
 */
export const crearProyecto = (datos) => {
    const nombreLimpio = datos.nombre ? datos.nombre.trim() : "";

    if (!nombreLimpio || !datos.clienteId || !datos.supervisorId) {
        return {
            exito: false,
            proyecto: null,
            mensaje: "El nombre del proyecto, el cliente y el supervisor son obligatorios."
        };
    }

    const nuevoProyecto = {
        id: generarSiguienteId(dbProyectos, "pro"),
        nombre: nombreLimpio,
        descripcion: datos.descripcion ? datos.descripcion.trim() : "",
        fechaInicio: datos.fechaInicio || "",
        fechaFinEstimada: datos.fechaFinEstimada || "",
        clienteId: datos.clienteId,
        supervisorId: datos.supervisorId,
        estadoId: datos.estadoId || "EstPro_2"
    };

    dbProyectos.push(nuevoProyecto);

    return {
        exito: true,
        proyecto: formatearProyecto(nuevoProyecto),
        mensaje: "Proyecto creado correctamente."
    };
};

/**
 * Actualiza la información de un proyecto existente.
 *
 * @param {string} id - Identificador del proyecto (ej. "pro_1").
 * @param {Object} datos - Campos modificados.
 * @returns {Object} Resultado { exito, proyecto, mensaje }.
 */
export const actualizarProyecto = (id, datos) => {
    const indice = dbProyectos.findIndex((p) => p.id === id);
    if (indice === -1) {
        return {
            exito: false,
            proyecto: null,
            mensaje: "Proyecto no encontrado."
        };
    }

    const actual = dbProyectos[indice];

    dbProyectos[indice] = {
        ...actual,
        nombre: datos.nombre !== undefined ? datos.nombre.trim() : actual.nombre,
        descripcion: datos.descripcion !== undefined ? datos.descripcion.trim() : actual.descripcion,
        fechaInicio: datos.fechaInicio !== undefined ? datos.fechaInicio : actual.fechaInicio,
        fechaFinEstimada: datos.fechaFinEstimada !== undefined ? datos.fechaFinEstimada : actual.fechaFinEstimada,
        clienteId: datos.clienteId !== undefined ? datos.clienteId : actual.clienteId,
        supervisorId: datos.supervisorId !== undefined ? datos.supervisorId : actual.supervisorId,
        estadoId: datos.estadoId !== undefined ? datos.estadoId : actual.estadoId
    };

    return {
        exito: true,
        proyecto: formatearProyecto(dbProyectos[indice]),
        mensaje: "Proyecto actualizado correctamente."
    };
};

/**
 * Elimina un proyecto enviándolo a la papelera (no se pierde nada).
 * Todo lo que depende del proyecto sale de sus listas y se guarda junto con él en una entrada
 * de la papelera: personal asignado, tareas, consumibles (con sus movimientos), herramientas e incidencias.
 * Desde servicioPapelera.js el Administrador puede restaurarlo o eliminarlo definitivamente.
 *
 * Funcionamiento:
 * 1. Busca el proyecto; si no existe retorna el error.
 * 2. Saca de sus listas los registros que dependen del proyecto (extraerRegistros).
 *    Los movimientos se sacan por los consumibles del proyecto.
 * 3. Quita el proyecto de dbProyectos.
 * 4. Crea la entrada de la papelera con el proyecto, los registros sacados y la fecha de hoy.
 *
 * @param {string} id - Identificador del proyecto.
 * @returns {Object} Resultado { exito, papeleraId, mensaje }.
 */
export const eliminarProyecto = (id) => {
    const indice = dbProyectos.findIndex((p) => p.id === id);
    if (indice === -1) {
        return {
            exito: false,
            papeleraId: null,
            mensaje: "Proyecto no encontrado."
        };
    }

    const proyecto = dbProyectos[indice];

    // Se sacan de sus listas todos los registros que dependen del proyecto
    const asignaciones = extraerRegistros(dbAsignaciones, (a) => a.proyectoId === id);
    const tareas = extraerRegistros(dbTareas, (t) => t.proyectoId === id);
    const consumibles = extraerRegistros(dbConsumibles, (c) => c.proyectoId === id);
    const idsConsumibles = consumibles.map((c) => c.id);
    const movimientos = extraerRegistros(dbMovimientos, (m) => idsConsumibles.includes(m.consumibleId));
    const herramientas = extraerRegistros(dbHerramientas, (h) => h.proyectoId === id);
    const incidencias = extraerRegistros(dbIncidencias, (inc) => inc.proyectoId === id);

    // Se quita el proyecto de la lista de proyectos activos
    dbProyectos.splice(indice, 1);

    // Se guarda todo junto en una nueva entrada de la papelera
    const entrada = {
        id: generarSiguienteId(dbPapelera, "pap"),
        fechaEliminacion: obtenerFechaHoy(),
        proyecto: proyecto,
        asignaciones: asignaciones,
        tareas: tareas,
        consumibles: consumibles,
        movimientos: movimientos,
        herramientas: herramientas,
        incidencias: incidencias
    };

    dbPapelera.push(entrada);

    return {
        exito: true,
        papeleraId: entrada.id,
        mensaje: "Proyecto enviado a la papelera."
    };
};