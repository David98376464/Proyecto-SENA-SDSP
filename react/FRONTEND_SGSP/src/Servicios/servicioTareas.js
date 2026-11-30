import {
    dbTareas,
    dbProyectos,
    dbUsuarios,
    dbEstadosTarea,
    dbEspecialidades,
    generarSiguienteNumero,
    buscarPorId,
    buscarIndicePorNumero,
    obtenerNombre,
    armarClave
} from "./almacenMemoria";
import { recalcularAvanceProyecto } from "./servicioProyectos";

function formatearTarea(tarea) {
    const responsable = tarea.idResponsable ? buscarPorId(dbUsuarios, tarea.idResponsable) : null;

    let nombreResponsable = "-";
    let nombreEspecialidadResponsable = "-";
    if (responsable) {
        nombreResponsable = responsable.nombre;
        nombreEspecialidadResponsable = obtenerNombre(dbEspecialidades, responsable.idEspecialidad);
    }

    return {
        ...tarea,
        clave: armarClave(tarea.idProyecto, tarea.numero),
        nombreProyecto: obtenerNombre(dbProyectos, tarea.idProyecto),
        nombreResponsable: nombreResponsable,
        nombreEspecialidadResponsable: nombreEspecialidadResponsable,
        nombreEstado: obtenerNombre(dbEstadosTarea, tarea.idEstadoTarea)
    };
}

export function obtenerTareas() {
    const lista = [];
    for (let i = 0; i < dbTareas.length; i++) {
        lista.push(formatearTarea(dbTareas[i]));
    }
    return lista;
}

export function obtenerTareasPorProyecto(idProyecto) {
    const lista = [];
    for (let i = 0; i < dbTareas.length; i++) {
        if (dbTareas[i].idProyecto === idProyecto) {
            lista.push(formatearTarea(dbTareas[i]));
        }
    }
    return lista;
}

export function obtenerTareasDeProyectos(idsProyectos) {
    const lista = [];
    for (let i = 0; i < dbTareas.length; i++) {
        if (idsProyectos.includes(dbTareas[i].idProyecto)) {
            lista.push(formatearTarea(dbTareas[i]));
        }
    }
    return lista;
}

export function obtenerTareasDeResponsable(idUsuario) {
    const lista = [];
    for (let i = 0; i < dbTareas.length; i++) {
        if (dbTareas[i].idResponsable === idUsuario) {
            lista.push(formatearTarea(dbTareas[i]));
        }
    }
    return lista;
}

export function obtenerTareasDeResponsableEnProyecto(idUsuario, idProyecto) {
    const lista = [];
    for (let i = 0; i < dbTareas.length; i++) {
        if (dbTareas[i].idResponsable === idUsuario && dbTareas[i].idProyecto === idProyecto) {
            lista.push(formatearTarea(dbTareas[i]));
        }
    }
    return lista;
}

export function obtenerTareasSinAsignar(idProyecto) {
    const lista = [];
    for (let i = 0; i < dbTareas.length; i++) {
        if (dbTareas[i].idProyecto === idProyecto && !dbTareas[i].idResponsable) {
            lista.push(formatearTarea(dbTareas[i]));
        }
    }
    return lista;
}

export function obtenerCronogramaProyecto(idProyecto) {
    const lista = obtenerTareasPorProyecto(idProyecto);

    for (let i = 0; i < lista.length; i++) {
        for (let j = i + 1; j < lista.length; j++) {
            const fechaI = lista[i].fechaLimite || "9999";
            const fechaJ = lista[j].fechaLimite || "9999";
            if (fechaJ < fechaI) {
                const auxiliar = lista[i];
                lista[i] = lista[j];
                lista[j] = auxiliar;
            }
        }
    }

    return lista;
}

export function contarTareasPorEstado(tareas, nombreEstado) {
    let total = 0;
    for (let i = 0; i < tareas.length; i++) {
        if (tareas[i].nombreEstado === nombreEstado) {
            total = total + 1;
        }
    }
    return total;
}

export function contarTareasPendientes(tareas) {
    let total = 0;
    for (let i = 0; i < tareas.length; i++) {
        if (tareas[i].nombreEstado !== "Completada") {
            total = total + 1;
        }
    }
    return total;
}

export function crearTarea(datos) {
    const nombre = datos.nombre ? datos.nombre.trim() : "";

    if (!nombre || !datos.idProyecto || !datos.fechaLimite) {
        return { exito: false, tarea: null, mensaje: "El nombre, el proyecto y la fecha límite son obligatorios." };
    }

    if (!buscarPorId(dbProyectos, datos.idProyecto)) {
        return { exito: false, tarea: null, mensaje: "El proyecto no existe." };
    }

    let idEstado = datos.idEstadoTarea;
    if (!idEstado && dbEstadosTarea.length > 0) {
        idEstado = dbEstadosTarea[0].id;
    }

    const nueva = {
        numero: generarSiguienteNumero(dbTareas, datos.idProyecto),
        idProyecto: datos.idProyecto,
        nombre: nombre,
        descripcion: datos.descripcion && datos.descripcion.trim() ? datos.descripcion.trim() : "Sin descripción",
        idResponsable: datos.idResponsable ? datos.idResponsable : null,
        fechaLimite: datos.fechaLimite,
        prioridad: datos.prioridad ? datos.prioridad : "Media",
        idEstadoTarea: idEstado,
        icono: "📋"
    };

    dbTareas.push(nueva);
    recalcularAvanceProyecto(nueva.idProyecto);

    return { exito: true, tarea: formatearTarea(nueva), mensaje: "Tarea creada correctamente." };
}

export function actualizarTarea(idProyecto, numero, datos) {
    const indice = buscarIndicePorNumero(dbTareas, idProyecto, numero);

    if (indice === -1) {
        return { exito: false, tarea: null, mensaje: "Tarea no encontrada." };
    }

    const actual = dbTareas[indice];

    if (datos.nombre !== undefined) {
        if (!datos.nombre.trim()) {
            return { exito: false, tarea: null, mensaje: "El nombre de la tarea es obligatorio." };
        }
        actual.nombre = datos.nombre.trim();
    }
    if (datos.descripcion !== undefined) {
        actual.descripcion = datos.descripcion.trim() ? datos.descripcion.trim() : "Sin descripción";
    }
    if (datos.idResponsable !== undefined) {
        actual.idResponsable = datos.idResponsable ? datos.idResponsable : null;
    }
    if (datos.fechaLimite !== undefined) {
        actual.fechaLimite = datos.fechaLimite;
    }
    if (datos.prioridad !== undefined) {
        actual.prioridad = datos.prioridad;
    }
    if (datos.idEstadoTarea !== undefined) {
        actual.idEstadoTarea = datos.idEstadoTarea;
    }

    const idProyectoAnterior = actual.idProyecto;
    if (datos.idProyecto !== undefined && datos.idProyecto !== actual.idProyecto) {
        actual.numero = generarSiguienteNumero(dbTareas, datos.idProyecto);
        actual.idProyecto = datos.idProyecto;
        recalcularAvanceProyecto(idProyectoAnterior);
    }

    recalcularAvanceProyecto(actual.idProyecto);

    return { exito: true, tarea: formatearTarea(actual), mensaje: "Tarea actualizada correctamente." };
}

export function avanzarEstadoTarea(idProyecto, numero) {
    const indice = buscarIndicePorNumero(dbTareas, idProyecto, numero);

    if (indice === -1) {
        return { exito: false, mensaje: "Tarea no encontrada." };
    }

    const actual = dbTareas[indice];
    let posicion = 0;
    for (let i = 0; i < dbEstadosTarea.length; i++) {
        if (dbEstadosTarea[i].id === actual.idEstadoTarea) {
            posicion = i;
        }
    }

    let siguiente = posicion + 1;
    if (siguiente > dbEstadosTarea.length - 1) {
        siguiente = dbEstadosTarea.length - 1;
    }

    actual.idEstadoTarea = dbEstadosTarea[siguiente].id;
    recalcularAvanceProyecto(idProyecto);

    return { exito: true, mensaje: "Estado actualizado correctamente." };
}

export function asignarTarea(idProyecto, numero, idResponsable) {
    return actualizarTarea(idProyecto, numero, { idResponsable: idResponsable });
}

export function eliminarTarea(idProyecto, numero) {
    const indice = buscarIndicePorNumero(dbTareas, idProyecto, numero);

    if (indice === -1) {
        return { exito: false, mensaje: "Tarea no encontrada." };
    }

    dbTareas.splice(indice, 1);
    recalcularAvanceProyecto(idProyecto);

    return { exito: true, mensaje: "Tarea eliminada correctamente." };
}
