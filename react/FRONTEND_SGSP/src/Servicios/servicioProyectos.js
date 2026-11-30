import {
    dbProyectos,
    dbClientes,
    dbUsuarios,
    dbEstadosProyecto,
    dbAsignaciones,
    dbTareas,
    dbIncidencias,
    dbConsumibles,
    dbHerramientas,
    dbMovimientos,
    generarSiguienteId,
    buscarPorId,
    buscarIndicePorId,
    obtenerNombre,
    esEstadoTareaCompletada
} from "./almacenMemoria";
import { estaAsignado } from "./servicioAsignaciones";

function formatearProyecto(proyecto) {
    return {
        ...proyecto,
        nombreCliente: obtenerNombre(dbClientes, proyecto.idCliente),
        nombreSupervisor: obtenerNombre(dbUsuarios, proyecto.idSupervisor),
        nombreEstado: obtenerNombre(dbEstadosProyecto, proyecto.idEstadoProyecto)
    };
}

function faltanDatosObligatorios(datos) {
    const nombre = datos.nombre ? datos.nombre.trim() : "";
    return !nombre || !datos.idSupervisor || !datos.idEstadoProyecto || !datos.idCliente || !datos.fechaInicio || !datos.fechaFin;
}

export function obtenerProyectos() {
    const lista = [];
    for (let i = 0; i < dbProyectos.length; i++) {
        lista.push(formatearProyecto(dbProyectos[i]));
    }
    return lista;
}

export function obtenerProyectoPorId(id) {
    const proyecto = buscarPorId(dbProyectos, id);
    if (!proyecto) {
        return null;
    }
    return formatearProyecto(proyecto);
}

export function puedeVerProyecto(rol, idUsuario, idProyecto) {
    const proyecto = buscarPorId(dbProyectos, idProyecto);

    if (!proyecto) {
        return false;
    }

    if (rol === "Administrador") {
        return true;
    }

    const asignado = estaAsignado(idUsuario, idProyecto);

    if (rol === "Supervisor") {
        return proyecto.idSupervisor === idUsuario || asignado;
    }

    return asignado;
}

export function obtenerProyectosVisibles(rol, idUsuario) {
    const lista = [];
    for (let i = 0; i < dbProyectos.length; i++) {
        if (puedeVerProyecto(rol, idUsuario, dbProyectos[i].id)) {
            lista.push(formatearProyecto(dbProyectos[i]));
        }
    }
    return lista;
}

export function obtenerIdsProyectosVisibles(rol, idUsuario) {
    const ids = [];
    for (let i = 0; i < dbProyectos.length; i++) {
        if (puedeVerProyecto(rol, idUsuario, dbProyectos[i].id)) {
            ids.push(dbProyectos[i].id);
        }
    }
    return ids;
}

export function contarProyectosPorEstado(proyectos, nombreEstado) {
    let total = 0;
    for (let i = 0; i < proyectos.length; i++) {
        if (proyectos[i].nombreEstado === nombreEstado) {
            total = total + 1;
        }
    }
    return total;
}

export function crearProyecto(datos) {
    if (faltanDatosObligatorios(datos)) {
        return { exito: false, proyecto: null, mensaje: "Por favor, completa todos los campos obligatorios." };
    }

    const nuevo = {
        id: generarSiguienteId(dbProyectos, "pro"),
        nombre: datos.nombre.trim(),
        descripcion: datos.descripcion && datos.descripcion.trim() ? datos.descripcion.trim() : "Sin descripción",
        idSupervisor: datos.idSupervisor,
        idEstadoProyecto: datos.idEstadoProyecto,
        idCliente: datos.idCliente,
        fechaInicio: datos.fechaInicio,
        fechaFin: datos.fechaFin,
        avance: 0
    };

    dbProyectos.push(nuevo);

    return { exito: true, proyecto: formatearProyecto(nuevo), mensaje: "Proyecto registrado correctamente." };
}

export function actualizarProyecto(id, datos) {
    const indice = buscarIndicePorId(dbProyectos, id);

    if (indice === -1) {
        return { exito: false, proyecto: null, mensaje: "Proyecto no encontrado." };
    }

    if (faltanDatosObligatorios(datos)) {
        return { exito: false, proyecto: null, mensaje: "Por favor, completa todos los campos obligatorios." };
    }

    const actual = dbProyectos[indice];
    actual.nombre = datos.nombre.trim();
    actual.descripcion = datos.descripcion && datos.descripcion.trim() ? datos.descripcion.trim() : "Sin descripción";
    actual.idSupervisor = datos.idSupervisor;
    actual.idEstadoProyecto = datos.idEstadoProyecto;
    actual.idCliente = datos.idCliente;
    actual.fechaInicio = datos.fechaInicio;
    actual.fechaFin = datos.fechaFin;

    return { exito: true, proyecto: formatearProyecto(actual), mensaje: "Proyecto actualizado correctamente." };
}

export function cambiarEstadoProyecto(id, idEstadoProyecto) {
    const proyecto = buscarPorId(dbProyectos, id);

    if (!proyecto) {
        return { exito: false, mensaje: "Proyecto no encontrado." };
    }

    proyecto.idEstadoProyecto = idEstadoProyecto;

    return { exito: true, mensaje: "Estado actualizado correctamente." };
}

export function cambiarAvanceProyecto(id, avance) {
    const proyecto = buscarPorId(dbProyectos, id);

    if (!proyecto) {
        return { exito: false, mensaje: "Proyecto no encontrado." };
    }

    let valor = Number(avance);
    if (valor < 0) {
        valor = 0;
    }
    if (valor > 100) {
        valor = 100;
    }
    proyecto.avance = valor;

    return { exito: true, mensaje: "Avance actualizado correctamente." };
}

export function recalcularAvanceProyecto(idProyecto) {
    const proyecto = buscarPorId(dbProyectos, idProyecto);

    if (!proyecto) {
        return;
    }

    let total = 0;
    let hechas = 0;

    for (let i = 0; i < dbTareas.length; i++) {
        if (dbTareas[i].idProyecto === idProyecto) {
            total = total + 1;
            if (esEstadoTareaCompletada(dbTareas[i].idEstadoTarea)) {
                hechas = hechas + 1;
            }
        }
    }

    if (total > 0) {
        proyecto.avance = Math.round((hechas / total) * 100);
    }
}

export function eliminarProyecto(id) {
    const indice = buscarIndicePorId(dbProyectos, id);

    if (indice === -1) {
        return { exito: false, mensaje: "Proyecto no encontrado." };
    }

    for (let i = dbAsignaciones.length - 1; i >= 0; i--) {
        if (dbAsignaciones[i].idProyecto === id) {
            dbAsignaciones.splice(i, 1);
        }
    }
    for (let i = dbTareas.length - 1; i >= 0; i--) {
        if (dbTareas[i].idProyecto === id) {
            dbTareas.splice(i, 1);
        }
    }
    for (let i = dbIncidencias.length - 1; i >= 0; i--) {
        if (dbIncidencias[i].idProyecto === id) {
            dbIncidencias.splice(i, 1);
        }
    }
    for (let i = dbMovimientos.length - 1; i >= 0; i--) {
        if (dbMovimientos[i].idProyecto === id) {
            dbMovimientos.splice(i, 1);
        }
    }
    for (let i = dbConsumibles.length - 1; i >= 0; i--) {
        if (dbConsumibles[i].idProyecto === id) {
            dbConsumibles.splice(i, 1);
        }
    }
    for (let i = dbHerramientas.length - 1; i >= 0; i--) {
        if (dbHerramientas[i].idProyecto === id) {
            dbHerramientas.splice(i, 1);
        }
    }

    dbProyectos.splice(indice, 1);

    return { exito: true, mensaje: "Proyecto eliminado correctamente." };
}

export function obtenerAvances(rol, idUsuario) {
    const proyectos = obtenerProyectosVisibles(rol, idUsuario);
    let suma = 0;
    let completados = 0;

    for (let i = 0; i < proyectos.length; i++) {
        let total = 0;
        let hechas = 0;

        for (let j = 0; j < dbTareas.length; j++) {
            if (dbTareas[j].idProyecto === proyectos[i].id) {
                total = total + 1;
                if (esEstadoTareaCompletada(dbTareas[j].idEstadoTarea)) {
                    hechas = hechas + 1;
                }
            }
        }

        proyectos[i].totalTareas = total;
        proyectos[i].tareasHechas = hechas;
        suma = suma + proyectos[i].avance;

        if (proyectos[i].avance === 100) {
            completados = completados + 1;
        }
    }

    let promedio = 0;
    if (proyectos.length > 0) {
        promedio = Math.round(suma / proyectos.length);
    }

    return { proyectos: proyectos, promedio: promedio, completados: completados };
}

export function calcularLineaDeTiempo(proyectos) {
    const DIA_MS = 86400000;

    if (proyectos.length === 0) {
        return { meses: [], barras: [] };
    }

    let minimo = new Date(proyectos[0].fechaInicio).getTime();
    let maximo = new Date(proyectos[0].fechaFin).getTime();

    for (let i = 1; i < proyectos.length; i++) {
        const inicio = new Date(proyectos[i].fechaInicio).getTime();
        const fin = new Date(proyectos[i].fechaFin).getTime();
        if (inicio < minimo) {
            minimo = inicio;
        }
        if (fin > maximo) {
            maximo = fin;
        }
    }

    const total = Math.max(maximo - minimo, DIA_MS);

    const meses = [];
    const cursor = new Date(minimo);
    cursor.setDate(1);
    while (cursor.getTime() <= maximo) {
        meses.push(cursor.toLocaleDateString("es-CO", { month: "short", year: "2-digit" }));
        cursor.setMonth(cursor.getMonth() + 1);
    }

    const barras = [];
    for (let i = 0; i < proyectos.length; i++) {
        const inicio = new Date(proyectos[i].fechaInicio).getTime();
        const fin = new Date(proyectos[i].fechaFin).getTime();
        barras.push({
            proyecto: proyectos[i],
            izquierda: ((inicio - minimo) / total) * 100,
            ancho: ((fin - inicio) / total) * 100
        });
    }

    return { meses: meses, barras: barras };
}
