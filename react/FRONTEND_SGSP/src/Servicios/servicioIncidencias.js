import {
    dbIncidencias,
    dbProyectos,
    dbUsuarios,
    generarSiguienteNumero,
    buscarPorId,
    buscarIndicePorNumero,
    obtenerNombre,
    armarClave
} from "./almacenMemoria";

function formatearIncidencia(incidencia) {
    return {
        ...incidencia,
        clave: armarClave(incidencia.idProyecto, incidencia.numero),
        codigo: "INC-" + String(incidencia.numero).padStart(3, "0"),
        nombreProyecto: obtenerNombre(dbProyectos, incidencia.idProyecto),
        nombreReportante: obtenerNombre(dbUsuarios, incidencia.idReportadoPor)
    };
}

export function obtenerIncidencias() {
    const lista = [];
    for (let i = 0; i < dbIncidencias.length; i++) {
        lista.push(formatearIncidencia(dbIncidencias[i]));
    }
    return lista;
}

export function obtenerIncidenciasPorProyecto(idProyecto) {
    const lista = [];
    for (let i = 0; i < dbIncidencias.length; i++) {
        if (dbIncidencias[i].idProyecto === idProyecto) {
            lista.push(formatearIncidencia(dbIncidencias[i]));
        }
    }
    return lista;
}

export function obtenerIncidenciasDeProyectos(idsProyectos) {
    const lista = [];
    for (let i = 0; i < dbIncidencias.length; i++) {
        if (idsProyectos.includes(dbIncidencias[i].idProyecto)) {
            lista.push(formatearIncidencia(dbIncidencias[i]));
        }
    }
    return lista;
}

export function contarIncidencias(incidencias, estado, prioridad) {
    let total = 0;
    for (let i = 0; i < incidencias.length; i++) {
        let cumple = true;
        if (estado === "abiertas" && incidencias[i].estado === "Resuelta") {
            cumple = false;
        }
        if (estado === "Resuelta" && incidencias[i].estado !== "Resuelta") {
            cumple = false;
        }
        if (prioridad && incidencias[i].prioridad !== prioridad) {
            cumple = false;
        }
        if (cumple) {
            total = total + 1;
        }
    }
    return total;
}

export function crearIncidencia(datos, idReportadoPor) {
    const titulo = datos.titulo ? datos.titulo.trim() : "";

    if (!titulo || !datos.idProyecto || !datos.categoria || !datos.fecha) {
        return { exito: false, incidencia: null, mensaje: "Por favor, completa todos los campos obligatorios." };
    }

    if (!buscarPorId(dbProyectos, datos.idProyecto)) {
        return { exito: false, incidencia: null, mensaje: "El proyecto no existe." };
    }

    const nueva = {
        numero: generarSiguienteNumero(dbIncidencias, datos.idProyecto),
        idProyecto: datos.idProyecto,
        titulo: titulo,
        categoria: datos.categoria,
        prioridad: datos.prioridad ? datos.prioridad : "Media",
        fecha: datos.fecha,
        estado: datos.estado ? datos.estado : "Pendiente",
        descripcion: datos.descripcion ? datos.descripcion : "",
        idReportadoPor: idReportadoPor
    };

    dbIncidencias.push(nueva);

    return { exito: true, incidencia: formatearIncidencia(nueva), mensaje: "Incidencia registrada correctamente." };
}

export function actualizarIncidencia(idProyecto, numero, datos) {
    const indice = buscarIndicePorNumero(dbIncidencias, idProyecto, numero);

    if (indice === -1) {
        return { exito: false, incidencia: null, mensaje: "Incidencia no encontrada." };
    }

    const titulo = datos.titulo ? datos.titulo.trim() : "";
    if (!titulo || !datos.idProyecto || !datos.categoria || !datos.fecha) {
        return { exito: false, incidencia: null, mensaje: "Por favor, completa todos los campos obligatorios." };
    }

    const actual = dbIncidencias[indice];
    actual.titulo = titulo;
    actual.categoria = datos.categoria;
    actual.prioridad = datos.prioridad ? datos.prioridad : actual.prioridad;
    actual.fecha = datos.fecha;
    actual.estado = datos.estado ? datos.estado : actual.estado;
    actual.descripcion = datos.descripcion ? datos.descripcion : "";

    if (datos.idProyecto !== actual.idProyecto) {
        actual.numero = generarSiguienteNumero(dbIncidencias, datos.idProyecto);
        actual.idProyecto = datos.idProyecto;
    }

    return { exito: true, incidencia: formatearIncidencia(actual), mensaje: "Incidencia actualizada correctamente." };
}

export function eliminarIncidencia(idProyecto, numero) {
    const indice = buscarIndicePorNumero(dbIncidencias, idProyecto, numero);

    if (indice === -1) {
        return { exito: false, mensaje: "Incidencia no encontrada." };
    }

    dbIncidencias.splice(indice, 1);

    return { exito: true, mensaje: "Incidencia eliminada correctamente." };
}
