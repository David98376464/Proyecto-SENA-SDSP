import {
    dbAsignaciones,
    dbUsuarios,
    dbProyectos,
    dbEspecialidades,
    buscarPorId,
    obtenerNombre
} from "./almacenMemoria";
import { obtenerFechaHoy } from "../Utilidades/utilidades";

export function estaAsignado(idUsuario, idProyecto) {
    for (let i = 0; i < dbAsignaciones.length; i++) {
        if (dbAsignaciones[i].idUsuario === idUsuario && dbAsignaciones[i].idProyecto === idProyecto) {
            return true;
        }
    }
    return false;
}

function formatearAsignacion(asignacion) {
    const usuario = buscarPorId(dbUsuarios, asignacion.idUsuario);
    const resultado = { ...asignacion, nombre: "", documento: "", correo: "", nombreEspecialidad: "-" };

    if (usuario) {
        resultado.nombre = usuario.nombre;
        resultado.documento = usuario.documento;
        resultado.correo = usuario.correo;
        resultado.nombreEspecialidad = obtenerNombre(dbEspecialidades, usuario.idEspecialidad);
    }

    return resultado;
}

export function obtenerPersonalDeProyecto(idProyecto) {
    const personal = [];
    for (let i = 0; i < dbAsignaciones.length; i++) {
        if (dbAsignaciones[i].idProyecto === idProyecto) {
            personal.push(formatearAsignacion(dbAsignaciones[i]));
        }
    }
    return personal;
}

export function obtenerIdsProyectosDeUsuario(idUsuario) {
    const ids = [];
    for (let i = 0; i < dbAsignaciones.length; i++) {
        if (dbAsignaciones[i].idUsuario === idUsuario) {
            ids.push(dbAsignaciones[i].idProyecto);
        }
    }
    return ids;
}

export function obtenerNombresProyectosDeUsuario(idUsuario) {
    const ids = obtenerIdsProyectosDeUsuario(idUsuario);
    let texto = "";

    for (let i = 0; i < ids.length; i++) {
        if (texto !== "") {
            texto = texto + ", ";
        }
        texto = texto + obtenerNombre(dbProyectos, ids[i]);
    }

    if (texto === "") {
        return "Sin proyecto";
    }
    return texto;
}

export function asignarUsuarioAProyecto(idUsuario, idProyecto) {
    if (!buscarPorId(dbUsuarios, idUsuario) || !buscarPorId(dbProyectos, idProyecto)) {
        return { exito: false, mensaje: "El usuario o el proyecto no existen." };
    }

    if (estaAsignado(idUsuario, idProyecto)) {
        return { exito: false, mensaje: "El usuario ya está asignado a este proyecto." };
    }

    dbAsignaciones.push({
        idProyecto: idProyecto,
        idUsuario: idUsuario,
        fechaInicio: obtenerFechaHoy()
    });

    return { exito: true, mensaje: "Personal asignado correctamente." };
}

export function quitarUsuarioDeProyecto(idUsuario, idProyecto) {
    for (let i = 0; i < dbAsignaciones.length; i++) {
        if (dbAsignaciones[i].idUsuario === idUsuario && dbAsignaciones[i].idProyecto === idProyecto) {
            dbAsignaciones.splice(i, 1);
            return { exito: true, mensaje: "Personal retirado del proyecto." };
        }
    }
    return { exito: false, mensaje: "La asignación no existe." };
}
