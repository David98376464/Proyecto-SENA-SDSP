import { dbUsuarios, dbProyectos, dbConsumibles, esEstadoTareaCompletada, dbTareas } from "./almacenMemoria";
import { obtenerProyectos, obtenerProyectosVisibles } from "./servicioProyectos";
import { obtenerTareas, obtenerTareasDeProyectos, obtenerTareasDeResponsable, contarTareasPendientes } from "./servicioTareas";
import { obtenerConsumibles, obtenerConsumiblesDeProyectos, contarConsumiblesPorEstado } from "./servicioConsumibles";
import { obtenerIncidenciasDeProyectos } from "./servicioIncidencias";

export function obtenerResumenAdmin() {
    const tareas = obtenerTareas();
    const consumibles = obtenerConsumibles();

    const materialesAgotados = [];
    for (let i = 0; i < consumibles.length; i++) {
        if (consumibles[i].estadoStock !== "Disponible") {
            materialesAgotados.push(consumibles[i]);
        }
    }

    let ultimaTareaCompletada = null;
    for (let i = dbTareas.length - 1; i >= 0; i--) {
        if (esEstadoTareaCompletada(dbTareas[i].idEstadoTarea)) {
            ultimaTareaCompletada = dbTareas[i];
            break;
        }
    }

    let ultimoProyecto = null;
    if (dbProyectos.length > 0) {
        ultimoProyecto = dbProyectos[dbProyectos.length - 1];
    }

    let ultimoUsuario = null;
    if (dbUsuarios.length > 0) {
        ultimoUsuario = dbUsuarios[dbUsuarios.length - 1];
    }

    return {
        proyectos: obtenerProyectos(),
        totalProyectos: dbProyectos.length,
        totalUsuarios: dbUsuarios.length,
        tareasPendientes: contarTareasPendientes(tareas),
        totalMateriales: dbConsumibles.length,
        materialesAgotados: materialesAgotados,
        ultimoProyecto: ultimoProyecto,
        ultimaTareaCompletada: ultimaTareaCompletada,
        ultimoUsuario: ultimoUsuario
    };
}

export function obtenerResumenSupervisor(idUsuario) {
    const misProyectos = obtenerProyectosVisibles("Supervisor", idUsuario);

    const ids = [];
    for (let i = 0; i < misProyectos.length; i++) {
        ids.push(misProyectos[i].id);
    }

    const tareas = obtenerTareasDeProyectos(ids);
    const tareasPendientes = [];
    for (let i = 0; i < tareas.length; i++) {
        if (tareas[i].nombreEstado !== "Completada") {
            tareasPendientes.push(tareas[i]);
        }
    }

    const incidencias = obtenerIncidenciasDeProyectos(ids);
    const incidenciasAbiertas = [];
    for (let i = 0; i < incidencias.length; i++) {
        if (incidencias[i].estado !== "Resuelta") {
            incidenciasAbiertas.push(incidencias[i]);
        }
    }

    const materiales = obtenerConsumiblesDeProyectos(ids);
    const disponibles = contarConsumiblesPorEstado(materiales, "Disponible");
    let porcentajeMateriales = 0;
    if (materiales.length > 0) {
        porcentajeMateriales = Math.round((disponibles / materiales.length) * 100);
    }

    return {
        misProyectos: misProyectos,
        tareasPendientes: tareasPendientes,
        incidenciasAbiertas: incidenciasAbiertas,
        porcentajeMateriales: porcentajeMateriales
    };
}

export function obtenerResumenEmpleado(idUsuario) {
    const misTareas = obtenerTareasDeResponsable(idUsuario);
    const completadas = [];
    const pendientes = [];

    for (let i = 0; i < misTareas.length; i++) {
        if (misTareas[i].nombreEstado === "Completada") {
            completadas.push(misTareas[i]);
        } else {
            pendientes.push(misTareas[i]);
        }
    }

    return {
        misTareas: misTareas,
        completadas: completadas,
        pendientes: pendientes,
        misProyectos: obtenerProyectosVisibles("Empleado", idUsuario)
    };
}
