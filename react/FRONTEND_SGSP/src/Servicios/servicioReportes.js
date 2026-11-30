import { dbAsignaciones, dbUsuarios, dbRoles, dbEspecialidades, obtenerNombre } from "./almacenMemoria";
import { obtenerProyectos } from "./servicioProyectos";
import { obtenerTareas } from "./servicioTareas";
import { obtenerConsumibles } from "./servicioConsumibles";
import { formatearFecha } from "../Utilidades/utilidades";
import { obtenerNombresProyectosDeUsuario } from "./servicioAsignaciones";

function proyectoPermitido(idProyecto, idsProyectos, idProyectoFiltro) {
    if (!idsProyectos.includes(idProyecto)) {
        return false;
    }
    return idProyectoFiltro === "all" || idProyecto === idProyectoFiltro;
}

export function obtenerReporte(tipo, idsProyectos, idProyectoFiltro) {
    const filas = [];

    if (tipo === "tareas") {
        const tareas = obtenerTareas();
        for (let i = 0; i < tareas.length; i++) {
            const t = tareas[i];
            if (proyectoPermitido(t.idProyecto, idsProyectos, idProyectoFiltro)) {
                filas.push([t.nombre, t.nombreProyecto, t.nombreResponsable, formatearFecha(t.fechaLimite), t.prioridad, t.nombreEstado]);
            }
        }
        return { columnas: ["Tarea", "Proyecto", "Responsable", "Fecha límite", "Prioridad", "Estado"], filas: filas };
    }

    if (tipo === "empleados") {
        for (let i = 0; i < dbUsuarios.length; i++) {
            const u = dbUsuarios[i];
            let participa = false;
            for (let j = 0; j < dbAsignaciones.length; j++) {
                if (dbAsignaciones[j].idUsuario === u.id && proyectoPermitido(dbAsignaciones[j].idProyecto, idsProyectos, idProyectoFiltro)) {
                    participa = true;
                }
            }
            if (participa) {
                filas.push([
                    u.nombre,
                    u.correo,
                    obtenerNombre(dbRoles, u.idRol),
                    obtenerNombre(dbEspecialidades, u.idEspecialidad),
                    obtenerNombresProyectosDeUsuario(u.id)
                ]);
            }
        }
        return { columnas: ["Nombre", "Correo", "Rol", "Especialidad", "Proyectos"], filas: filas };
    }

    if (tipo === "materiales") {
        const consumibles = obtenerConsumibles();
        for (let i = 0; i < consumibles.length; i++) {
            const c = consumibles[i];
            if (proyectoPermitido(c.idProyecto, idsProyectos, idProyectoFiltro)) {
                filas.push([c.nombre, c.categoria, c.nombreProyecto, c.cantidad, c.nombreUnidad, c.estadoStock]);
            }
        }
        return { columnas: ["Material", "Categoría", "Proyecto", "Cantidad", "Unidad", "Estado"], filas: filas };
    }

    const proyectos = obtenerProyectos();
    for (let i = 0; i < proyectos.length; i++) {
        const p = proyectos[i];
        if (proyectoPermitido(p.id, idsProyectos, idProyectoFiltro)) {
            filas.push([p.nombre, p.nombreSupervisor, p.nombreCliente, formatearFecha(p.fechaInicio), formatearFecha(p.fechaFin), p.nombreEstado, p.avance + "%"]);
        }
    }
    return { columnas: ["Proyecto", "Supervisor", "Cliente", "Inicio", "Fin", "Estado", "Avance"], filas: filas };
}

export function obtenerResumenReporte(idsProyectos) {
    const tareas = obtenerTareas();
    let totalTareas = 0;
    for (let i = 0; i < tareas.length; i++) {
        if (idsProyectos.includes(tareas[i].idProyecto)) {
            totalTareas = totalTareas + 1;
        }
    }

    const consumibles = obtenerConsumibles();
    let totalMateriales = 0;
    for (let i = 0; i < consumibles.length; i++) {
        if (idsProyectos.includes(consumibles[i].idProyecto)) {
            totalMateriales = totalMateriales + 1;
        }
    }

    const empleados = [];
    for (let i = 0; i < dbAsignaciones.length; i++) {
        if (idsProyectos.includes(dbAsignaciones[i].idProyecto) && !empleados.includes(dbAsignaciones[i].idUsuario)) {
            empleados.push(dbAsignaciones[i].idUsuario);
        }
    }

    return {
        proyectos: idsProyectos.length,
        tareas: totalTareas,
        empleados: empleados.length,
        materiales: totalMateriales
    };
}
