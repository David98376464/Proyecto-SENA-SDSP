import {
    dbUsuarios,
    dbRoles,
    dbEspecialidades,
    dbEstadosUsuario,
    dbProyectos,
    dbTareas,
    dbAsignaciones,
    generarSiguienteId,
    buscarPorId,
    buscarIndicePorId,
    obtenerNombre
} from "./almacenMemoria";
import { asignarUsuarioAProyecto, obtenerNombresProyectosDeUsuario } from "./servicioAsignaciones";

const ESTADO_ACTIVO = "EstUsr_1";
const ROL_ADMINISTRADOR = "Rol_1";

function formatearUsuario(usuario) {
    const copia = { ...usuario };
    delete copia.clave;

    copia.nombreRol = obtenerNombre(dbRoles, usuario.idRol);
    copia.nombreEspecialidad = obtenerNombre(dbEspecialidades, usuario.idEspecialidad);
    copia.nombreEstado = obtenerNombre(dbEstadosUsuario, usuario.idEstadoUsuario);
    copia.esActivo = usuario.idEstadoUsuario === ESTADO_ACTIVO;
    copia.nombresProyectos = obtenerNombresProyectosDeUsuario(usuario.id);

    return copia;
}

function correoYaExiste(correo, idUsuarioActual) {
    const correoLimpio = correo.trim().toLowerCase();
    for (let i = 0; i < dbUsuarios.length; i++) {
        if (dbUsuarios[i].id !== idUsuarioActual && dbUsuarios[i].correo.toLowerCase() === correoLimpio) {
            return true;
        }
    }
    return false;
}

export function obtenerUsuarios() {
    const lista = [];
    for (let i = 0; i < dbUsuarios.length; i++) {
        lista.push(formatearUsuario(dbUsuarios[i]));
    }
    return lista;
}

export function obtenerUsuarioPorId(id) {
    const usuario = buscarPorId(dbUsuarios, id);
    if (!usuario) {
        return null;
    }
    return formatearUsuario(usuario);
}

export function obtenerUsuariosPorRol(nombreRol) {
    const lista = [];
    for (let i = 0; i < dbUsuarios.length; i++) {
        if (obtenerNombre(dbRoles, dbUsuarios[i].idRol) === nombreRol) {
            lista.push(formatearUsuario(dbUsuarios[i]));
        }
    }
    return lista;
}

export function obtenerUsuariosSinAdministrador() {
    const lista = [];
    for (let i = 0; i < dbUsuarios.length; i++) {
        if (dbUsuarios[i].idRol !== ROL_ADMINISTRADOR) {
            lista.push(formatearUsuario(dbUsuarios[i]));
        }
    }
    return lista;
}

export function crearUsuario(datos) {
    const nombre = datos.nombre ? datos.nombre.trim() : "";
    const documento = datos.documento ? datos.documento.trim() : "";
    const correo = datos.correo ? datos.correo.trim() : "";

    if (!nombre || !documento || !correo || !datos.idRol || !datos.idEspecialidad || !datos.idEstadoUsuario) {
        return { exito: false, usuario: null, mensaje: "Por favor, completa todos los campos obligatorios." };
    }

    if (correoYaExiste(correo, null)) {
        return { exito: false, usuario: null, mensaje: "Ya existe un usuario con ese correo." };
    }

    if (!datos.clave || !datos.clave.trim()) {
        return { exito: false, usuario: null, mensaje: "Escribe la contraseña de acceso." };
    }

    const nuevo = {
        id: generarSiguienteId(dbUsuarios, "Usr"),
        nombre: nombre,
        documento: documento,
        telefono: datos.telefono ? datos.telefono.trim() : "",
        correo: correo,
        clave: datos.clave,
        idRol: datos.idRol,
        idEspecialidad: datos.idEspecialidad,
        idEstadoUsuario: datos.idEstadoUsuario
    };

    dbUsuarios.push(nuevo);

    if (datos.idProyecto) {
        asignarUsuarioAProyecto(nuevo.id, datos.idProyecto);
    }

    return { exito: true, usuario: formatearUsuario(nuevo), mensaje: "Usuario creado correctamente." };
}

export function actualizarUsuario(id, datos) {
    const indice = buscarIndicePorId(dbUsuarios, id);

    if (indice === -1) {
        return { exito: false, usuario: null, mensaje: "Usuario no encontrado." };
    }

    const nombre = datos.nombre ? datos.nombre.trim() : "";
    const documento = datos.documento ? datos.documento.trim() : "";
    const correo = datos.correo ? datos.correo.trim() : "";

    if (!nombre || !documento || !correo || !datos.idRol || !datos.idEspecialidad || !datos.idEstadoUsuario) {
        return { exito: false, usuario: null, mensaje: "Por favor, completa todos los campos obligatorios." };
    }

    if (correoYaExiste(correo, id)) {
        return { exito: false, usuario: null, mensaje: "Ya existe un usuario con ese correo." };
    }

    const actual = dbUsuarios[indice];
    actual.nombre = nombre;
    actual.documento = documento;
    actual.telefono = datos.telefono ? datos.telefono.trim() : "";
    actual.correo = correo;
    actual.idRol = datos.idRol;
    actual.idEspecialidad = datos.idEspecialidad;
    actual.idEstadoUsuario = datos.idEstadoUsuario;

    if (datos.clave) {
        actual.clave = datos.clave;
    }

    if (datos.idProyecto) {
        asignarUsuarioAProyecto(id, datos.idProyecto);
    }

    return { exito: true, usuario: formatearUsuario(actual), mensaje: "Usuario actualizado correctamente." };
}

export function actualizarPerfil(id, datos) {
    const indice = buscarIndicePorId(dbUsuarios, id);

    if (indice === -1) {
        return { exito: false, mensaje: "Usuario no encontrado." };
    }

    const nombre = datos.nombre ? datos.nombre.trim() : "";
    const correo = datos.correo ? datos.correo.trim() : "";

    if (!nombre || !correo) {
        return { exito: false, mensaje: "El nombre y el correo son obligatorios." };
    }

    if (correoYaExiste(correo, id)) {
        return { exito: false, mensaje: "Ya existe un usuario con ese correo." };
    }

    dbUsuarios[indice].nombre = nombre;
    dbUsuarios[indice].correo = correo;
    dbUsuarios[indice].telefono = datos.telefono ? datos.telefono.trim() : "";

    return { exito: true, mensaje: "Perfil actualizado correctamente." };
}

export function eliminarUsuario(id, idUsuarioActual) {
    const indice = buscarIndicePorId(dbUsuarios, id);

    if (indice === -1) {
        return { exito: false, mensaje: "Usuario no encontrado." };
    }

    if (id === idUsuarioActual) {
        return { exito: false, mensaje: "No puedes eliminar el usuario con el que iniciaste sesión." };
    }

    for (let i = 0; i < dbTareas.length; i++) {
        if (dbTareas[i].idResponsable === id) {
            return { exito: false, mensaje: "No se puede eliminar: el usuario tiene tareas o proyectos a su cargo." };
        }
    }

    for (let i = 0; i < dbProyectos.length; i++) {
        if (dbProyectos[i].idSupervisor === id) {
            return { exito: false, mensaje: "No se puede eliminar: el usuario tiene tareas o proyectos a su cargo." };
        }
    }

    for (let i = dbAsignaciones.length - 1; i >= 0; i--) {
        if (dbAsignaciones[i].idUsuario === id) {
            dbAsignaciones.splice(i, 1);
        }
    }

    dbUsuarios.splice(indice, 1);

    return { exito: true, mensaje: "Usuario eliminado correctamente." };
}
