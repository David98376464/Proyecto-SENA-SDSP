import {
    dbUsuarios,
    dbRoles
} from "./almacenMemoria";

/**
 * Id del usuario que tiene la sesión iniciada (o null si nadie la ha iniciado).
 * Se guarda solo el id y no una copia del usuario para que, si el usuario edita su perfil,
 * obtenerSesion() siempre devuelva sus datos actualizados.
 * Al recargar la página (F5) esta variable vuelve a null y hay que iniciar sesión otra vez.
 */
let usuarioSesionId = null;

/**
 * Nombres de los roles que pueden entrar al sistema. Los menús y permisos
 * solo existen para estos tres roles base.
 */
const ROLES_CON_ACCESO = ["Administrador", "Supervisor", "Empleado"];

/**
 * Valida las credenciales de un usuario contra la colección en memoria
 * y retorna la sesión enriquecida con el nombre de su rol.
 * Si las credenciales son correctas, deja la sesión iniciada (ver obtenerSesion).
 *
 * Funcionamiento:
 * 1. Busca un usuario con ese correo (sin importar mayúsculas) y esa contraseña.
 * 2. Verifica que el usuario esté activo ("EstUsr_1").
 * 3. Verifica que su rol sea Administrador, Supervisor o Empleado.
 * 4. Si se indicó rolEsperado (el tipo de usuario elegido en el login), verifica que coincida con su rol.
 * 5. Guarda el id del usuario como sesión actual y lo retorna sin la contraseña.
 *
 * @param {string} correo - Correo electrónico ingresado en el formulario.
 * @param {string} password - Contraseña ingresada en el formulario.
 * @param {string|null} rolEsperado - Opcional. Nombre del rol elegido en el login ("Administrador", etc.).
 * @returns {Object} Objeto con estado { exito, usuario, mensaje }.
 */
export const iniciarSesion = (correo, password, rolEsperado = null) => {
    const usuarioEncontrado = dbUsuarios.find(
        (u) => u.correo.toLowerCase() === correo.trim().toLowerCase() && u.password === password
    );

    if (!usuarioEncontrado) {
        return {
            exito: false,
            usuario: null,
            mensaje: "Correo o contraseña incorrectos."
        };
    }

    if (usuarioEncontrado.estadoId !== "EstUsr_1") {
        return {
            exito: false,
            usuario: null,
            mensaje: "Este usuario se encuentra inactivo en el sistema."
        };
    }

    const rol = dbRoles.find((r) => r.id === usuarioEncontrado.rolId);
    const nombreRol = rol ? rol.nombre : "Sin rol";

    if (!ROLES_CON_ACCESO.includes(nombreRol)) {
        return {
            exito: false,
            usuario: null,
            mensaje: "Este usuario no tiene un rol con acceso."
        };
    }

    if (rolEsperado && rolEsperado !== nombreRol) {
        return {
            exito: false,
            usuario: null,
            mensaje: "El usuario no corresponde al tipo de usuario seleccionado."
        };
    }

    const { password: _, ...usuarioSinPassword } = usuarioEncontrado;

    // Todo está correcto: se deja la sesión iniciada
    usuarioSesionId = usuarioEncontrado.id;

    return {
        exito: true,
        usuario: {
            ...usuarioSinPassword,
            nombreRol: nombreRol
        },
        mensaje: "Inicio de sesión exitoso."
    };
};

/**
 * Retorna el usuario que tiene la sesión iniciada (sin contraseña y con el nombre de su rol).
 *
 * Funcionamiento:
 * 1. Si nadie ha iniciado sesión, retorna null.
 * 2. Busca el usuario por el id guardado; si ya no existe (fue eliminado) limpia la sesión y retorna null.
 * 3. Retorna el usuario enriquecido con nombreRol.
 *
 * @returns {Object|null} Usuario en sesión o null si no hay sesión.
 */
export const obtenerSesion = () => {
    if (!usuarioSesionId) {
        return null;
    }

    const usuario = dbUsuarios.find((u) => u.id === usuarioSesionId);

    if (!usuario) {
        usuarioSesionId = null;
        return null;
    }

    const rol = dbRoles.find((r) => r.id === usuario.rolId);
    const { password: _, ...usuarioSinPassword } = usuario;

    return {
        ...usuarioSinPassword,
        nombreRol: rol ? rol.nombre : "Sin rol"
    };
};

/**
 * Cierra la sesión actual. Los datos del sistema se conservan en memoria
 * (por eso al entrar con otro rol se ven los cambios hechos antes).
 *
 * @returns {Object} Resultado { exito, mensaje }.
 */
export const cerrarSesion = () => {
    usuarioSesionId = null;

    return {
        exito: true,
        mensaje: "Sesión cerrada correctamente."
    };
};

/**
 * Cambia la contraseña de un usuario verificando primero la contraseña actual.
 *
 * Funcionamiento:
 * 1. Verifica que la nueva contraseña no esté vacía.
 * 2. Busca al usuario por su id.
 * 3. Compara la contraseña actual con === (el login es sencillo, sin encriptar).
 * 4. Reemplaza el usuario en la lista con la contraseña nueva.
 *
 * @param {string} usuarioId - ID del usuario que cambia su contraseña (ej. "Usr_2").
 * @param {string} claveActual - Contraseña actual escrita en el formulario.
 * @param {string} claveNueva - Contraseña nueva escrita en el formulario.
 * @returns {Object} Resultado { exito, mensaje }.
 */
export const cambiarClave = (usuarioId, claveActual, claveNueva) => {
    if (!claveNueva || claveNueva.trim() === "") {
        return {
            exito: false,
            mensaje: "La nueva contraseña no puede estar vacía."
        };
    }

    const indice = dbUsuarios.findIndex((u) => u.id === usuarioId);
    if (indice === -1) {
        return {
            exito: false,
            mensaje: "Usuario no encontrado."
        };
    }

    if (dbUsuarios[indice].password !== claveActual) {
        return {
            exito: false,
            mensaje: "La contraseña actual no es correcta."
        };
    }

    dbUsuarios[indice] = {
        ...dbUsuarios[indice],
        password: claveNueva
    };

    return {
        exito: true,
        mensaje: "Contraseña actualizada correctamente."
    };
};

/**
 * Restablece la contraseña de un usuario a partir de su correo
 * (flujo "olvidé mi contraseña" de la pantalla de login).
 *
 * @param {string} correo - Correo de la cuenta que se quiere recuperar.
 * @param {string} claveNueva - Contraseña nueva.
 * @returns {Object} Resultado { exito, mensaje }.
 */
export const restablecerClave = (correo, claveNueva) => {
    if (!claveNueva || claveNueva.trim() === "") {
        return {
            exito: false,
            mensaje: "La nueva contraseña no puede estar vacía."
        };
    }

    const indice = dbUsuarios.findIndex(
        (u) => u.correo.toLowerCase() === String(correo).trim().toLowerCase()
    );
    if (indice === -1) {
        return {
            exito: false,
            mensaje: "No encontramos una cuenta con ese correo."
        };
    }

    dbUsuarios[indice] = {
        ...dbUsuarios[indice],
        password: claveNueva
    };

    return {
        exito: true,
        mensaje: "Contraseña restablecida correctamente."
    };
};

/**
 * Retorna la lista de usuarios activos en el sistema (sin contraseñas)
 * enriquecidos con el nombre de su rol.
 *
 * @returns {Array<Object>} Lista de usuarios activos listos para selectores o tablas.
 */
export const obtenerUsuariosActivos = () => {
    const activos = dbUsuarios.filter((u) => u.estadoId === "EstUsr_1");

    return activos.map((usuario) => {
        const rol = dbRoles.find((r) => r.id === usuario.rolId);

        const { password: _, ...usuarioSinPassword } = usuario;

        return {
            ...usuarioSinPassword,
            nombreRol: rol ? rol.nombre : "Sin rol"
        };
    });
};