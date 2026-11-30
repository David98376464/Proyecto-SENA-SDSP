import { dbUsuarios, dbRoles, buscarPorId } from "./almacenMemoria";

const ESTADO_ACTIVO = "EstUsr_1";
const ROLES_CON_ACCESO = ["Administrador", "Supervisor", "Empleado"];

function buscarUsuarioPorCorreo(correo) {
    const correoLimpio = String(correo).trim().toLowerCase();
    for (let i = 0; i < dbUsuarios.length; i++) {
        if (dbUsuarios[i].correo.toLowerCase() === correoLimpio) {
            return dbUsuarios[i];
        }
    }
    return null;
}

export function iniciarSesion(correo, clave, rolEsperado) {
    const usuario = buscarUsuarioPorCorreo(correo);

    if (!usuario || !usuario.clave || usuario.clave !== clave) {
        return { ok: false, mensaje: "Correo o contraseña incorrectos." };
    }

    if (usuario.idEstadoUsuario !== ESTADO_ACTIVO) {
        return { ok: false, mensaje: "Este usuario está inactivo." };
    }

    const rol = buscarPorId(dbRoles, usuario.idRol);
    if (!rol || !ROLES_CON_ACCESO.includes(rol.nombre)) {
        return { ok: false, mensaje: "Este usuario no tiene un rol con acceso." };
    }

    if (rolEsperado && rolEsperado !== rol.nombre) {
        return { ok: false, mensaje: "El usuario no corresponde al tipo de usuario seleccionado." };
    }

    return { ok: true, rol: rol.nombre, idUsuario: usuario.id, mensaje: "Inicio de sesión exitoso." };
}

export function cambiarClave(idUsuario, claveActual, claveNueva) {
    const usuario = buscarPorId(dbUsuarios, idUsuario);

    if (!usuario || usuario.clave !== claveActual) {
        return false;
    }

    usuario.clave = claveNueva;
    return true;
}

export function restablecerClave(correo, claveNueva) {
    const usuario = buscarUsuarioPorCorreo(correo);

    if (!usuario) {
        return false;
    }

    usuario.clave = claveNueva;
    return true;
}
