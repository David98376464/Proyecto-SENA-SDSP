import {
    dbPapelera,
    dbProyectos,
    dbClientes,
    dbUsuarios,
    dbAsignaciones,
    dbTareas,
    dbConsumibles,
    dbMovimientos,
    dbHerramientas,
    dbIncidencias
} from "./almacenMemoria";

/**
 * Papelera de proyectos. Cuando se elimina un proyecto (ver eliminarProyecto en
 * servicioProyectos.js) se guarda aquí con toda su información.
 * Solo el Administrador debe ver y usar la papelera: esa restricción se controla
 * en la interfaz (menú y Permisos.js). Las confirmaciones (por ejemplo antes de eliminar
 * definitivamente) también se piden en la pantalla, con la función confirmar().
 */

/**
 * Ordena una lista en el mismo sitio según la parte numérica de sus IDs
 * (ej. "tar_2" va antes que "tar_10"). Se usa al restaurar para que los registros
 * vuelvan al lugar que tenían y no queden al final de la lista.
 *
 * @param {Array<Object>} lista - Lista en memoria que se ordena.
 */
const ordenarPorId = (lista) => {
    lista.sort((a, b) => Number(a.id.split("_")[1]) - Number(b.id.split("_")[1]));
};

/**
 * Retorna las entradas de la papelera con un resumen de lo que contiene cada una.
 *
 * Funcionamiento:
 * 1. Recorre cada entrada de dbPapelera.
 * 2. Busca el nombre del cliente y del supervisor del proyecto eliminado.
 * 3. Cuenta cuántos registros de cada tipo se guardaron junto con el proyecto.
 *
 * @returns {Array<Object>} Entradas de la papelera: { id, fechaEliminacion, proyecto, nombreProyecto,
 * nombreCliente, nombreSupervisor, totales }.
 */
export const obtenerPapelera = () => {
    return dbPapelera.map((entrada) => {
        const cliente = dbClientes.find((c) => c.id === entrada.proyecto.clienteId);
        const supervisor = dbUsuarios.find((u) => u.id === entrada.proyecto.supervisorId);

        return {
            id: entrada.id,
            fechaEliminacion: entrada.fechaEliminacion,
            proyecto: entrada.proyecto,
            nombreProyecto: entrada.proyecto.nombre,
            nombreCliente: cliente ? cliente.nombre : "Sin cliente",
            nombreSupervisor: supervisor ? supervisor.nombre : "Sin supervisor",
            totales: {
                asignaciones: entrada.asignaciones.length,
                tareas: entrada.tareas.length,
                consumibles: entrada.consumibles.length,
                movimientos: entrada.movimientos.length,
                herramientas: entrada.herramientas.length,
                incidencias: entrada.incidencias.length
            }
        };
    });
};

/**
 * Restaura un proyecto de la papelera: vuelve a quedar todo como estaba
 * (proyecto, tareas, consumibles con sus movimientos, herramientas, incidencias y personal asignado).
 *
 * Funcionamiento:
 * 1. Busca la entrada de la papelera.
 * 2. Verifica que el cliente y el supervisor del proyecto todavía existan.
 * 3. Devuelve cada registro a su lista original (los IDs no se repiten porque la papelera
 *    se tiene en cuenta al generar IDs nuevos).
 * 4. Del personal asignado solo se restauran las personas que todavía existen.
 * 5. Ordena las listas por ID para que cada registro quede en su lugar original.
 * 6. Quita la entrada de la papelera.
 *
 * @param {string} papeleraId - ID de la entrada de la papelera (ej. "pap_1").
 * @returns {Object} Resultado { exito, proyectoId, asignacionesOmitidas, mensaje }.
 */
export const restaurarProyecto = (papeleraId) => {
    const indice = dbPapelera.findIndex((e) => e.id === papeleraId);
    if (indice === -1) {
        return {
            exito: false,
            proyectoId: null,
            asignacionesOmitidas: 0,
            mensaje: "No se encontró el proyecto en la papelera."
        };
    }

    const entrada = dbPapelera[indice];

    // El proyecto necesita que su cliente y su supervisor sigan existiendo
    if (!dbClientes.some((c) => c.id === entrada.proyecto.clienteId)) {
        return {
            exito: false,
            proyectoId: null,
            asignacionesOmitidas: 0,
            mensaje: "No se puede restaurar: el cliente del proyecto ya no existe."
        };
    }

    if (!dbUsuarios.some((u) => u.id === entrada.proyecto.supervisorId)) {
        return {
            exito: false,
            proyectoId: null,
            asignacionesOmitidas: 0,
            mensaje: "No se puede restaurar: el supervisor del proyecto ya no existe."
        };
    }

    // Se devuelve cada registro a su lista
    dbProyectos.push(entrada.proyecto);
    dbTareas.push(...entrada.tareas);
    dbConsumibles.push(...entrada.consumibles);
    dbMovimientos.push(...entrada.movimientos);
    dbHerramientas.push(...entrada.herramientas);
    dbIncidencias.push(...entrada.incidencias);

    // Del personal solo vuelven los usuarios que todavía existen
    const asignacionesValidas = entrada.asignaciones.filter(
        (a) => dbUsuarios.some((u) => u.id === a.usuarioId)
    );
    dbAsignaciones.push(...asignacionesValidas);

    // Cada lista se ordena por ID para que lo restaurado quede en su posición original
    [dbProyectos, dbTareas, dbConsumibles, dbMovimientos, dbHerramientas, dbIncidencias, dbAsignaciones]
        .forEach((lista) => ordenarPorId(lista));

    // La entrada sale de la papelera
    dbPapelera.splice(indice, 1);

    return {
        exito: true,
        proyectoId: entrada.proyecto.id,
        asignacionesOmitidas: entrada.asignaciones.length - asignacionesValidas.length,
        mensaje: "Proyecto restaurado correctamente."
    };
};

/**
 * Elimina definitivamente un proyecto de la papelera junto con toda su información
 * (tareas, consumibles y sus movimientos, herramientas, incidencias y personal asignado).
 * Esta acción no se puede deshacer, por eso la pantalla debe pedir confirmación antes de llamarla.
 *
 * @param {string} papeleraId - ID de la entrada de la papelera (ej. "pap_1").
 * @returns {Object} Resultado { exito, mensaje }.
 */
export const eliminarDefinitivamente = (papeleraId) => {
    const indice = dbPapelera.findIndex((e) => e.id === papeleraId);
    if (indice === -1) {
        return {
            exito: false,
            mensaje: "No se encontró el proyecto en la papelera."
        };
    }

    dbPapelera.splice(indice, 1);

    return {
        exito: true,
        mensaje: "Proyecto eliminado definitivamente junto con toda su información."
    };
};