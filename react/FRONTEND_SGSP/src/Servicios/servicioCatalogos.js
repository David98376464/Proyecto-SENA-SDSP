import {
    dbRoles,
    dbEspecialidades,
    dbEstadoUsuarios,
    dbEstadoClientes,
    dbEstadoProyectos,
    dbEstadoTareas,
    dbEstadoIncidencias,
    dbUnidades,
    dbTiposMovimiento,
    dbUsuarios,
    dbClientes,
    dbProyectos,
    dbTareas,
    dbIncidencias,
    dbConsumibles,
    dbMovimientos,
    generarSiguienteId,
    obtenerRegistrosEnPapelera
} from "./almacenMemoria";

/**
 * Mapa interno que vincula cada clave de catálogo con su colección en memoria,
 * el prefijo exacto de sus identificadores y los lugares donde se usa (usos).
 *
 * Cada elemento de "usos" indica:
 * - coleccion: lista donde se usa el catálogo (ej. dbUsuarios).
 * - campo: campo de esa lista que guarda el ID del catálogo (ej. "rolId").
 * - nombre: texto que se muestra al usuario si no se puede eliminar.
 * - papelera: (opcional) tipo de registro de la papelera que también se debe revisar.
 */
const MAPA_CATALOGOS = {
    roles: {
        coleccion: dbRoles,
        prefijo: "Rol",
        usos: [{ coleccion: dbUsuarios, campo: "rolId", nombre: "Usuarios" }]
    },
    especialidades: {
        coleccion: dbEspecialidades,
        prefijo: "Esp",
        usos: [{ coleccion: dbUsuarios, campo: "especialidadId", nombre: "Usuarios" }]
    },
    estadoUsuarios: {
        coleccion: dbEstadoUsuarios,
        prefijo: "EstUsr",
        usos: [{ coleccion: dbUsuarios, campo: "estadoId", nombre: "Usuarios" }]
    },
    estadoClientes: {
        coleccion: dbEstadoClientes,
        prefijo: "estCli",
        usos: [{ coleccion: dbClientes, campo: "estadoId", nombre: "Clientes" }]
    },
    estadoProyectos: {
        coleccion: dbEstadoProyectos,
        prefijo: "EstPro",
        usos: [{ coleccion: dbProyectos, campo: "estadoId", nombre: "Proyectos", papelera: "proyectos" }]
    },
    estadoTareas: {
        coleccion: dbEstadoTareas,
        prefijo: "EstTar",
        usos: [{ coleccion: dbTareas, campo: "estadoId", nombre: "Tareas", papelera: "tareas" }]
    },
    estadoIncidencias: {
        coleccion: dbEstadoIncidencias,
        prefijo: "EstInc",
        usos: [{ coleccion: dbIncidencias, campo: "estadoId", nombre: "Incidencias", papelera: "incidencias" }]
    },
    unidades: {
        coleccion: dbUnidades,
        prefijo: "Um",
        usos: [{ coleccion: dbConsumibles, campo: "unidadId", nombre: "Consumibles", papelera: "consumibles" }]
    },
    tiposMovimiento: {
        coleccion: dbTiposMovimiento,
        prefijo: "TipMov",
        usos: [{ coleccion: dbMovimientos, campo: "tipoMovimientoId", nombre: "Movimientos", papelera: "movimientos" }]
    }
};

/**
 * Valores permitidos para el efecto de un tipo de movimiento:
 * "Suma" aumenta la cantidad del consumible y "Resta" la disminuye.
 */
const EFECTOS_MOVIMIENTO = ["Suma", "Resta"];

/**
 * Revisa si un registro de un catálogo está siendo usado por otros datos del sistema.
 *
 * Funcionamiento:
 * 1. Recorre cada lugar de uso definido en config.usos.
 * 2. Busca en la lista activa algún registro que tenga ese ID en el campo indicado.
 * 3. Si el uso tiene papelera, busca también entre los proyectos eliminados que están en la papelera.
 *
 * @param {Object} config - Configuración del catálogo (elemento de MAPA_CATALOGOS).
 * @param {string} id - Identificador del registro del catálogo.
 * @returns {Object|undefined} El primer uso encontrado (con su nombre) o undefined si no está en uso.
 */
const buscarUso = (config, id) => {
    return config.usos.find((uso) => {
        const enActivos = uso.coleccion.some((item) => item[uso.campo] === id);

        const enPapelera = uso.papelera
            ? obtenerRegistrosEnPapelera(uso.papelera).some((item) => item[uso.campo] === id)
            : false;

        return enActivos || enPapelera;
    });
};

/**
 * Retorna una copia de todos los registros de un catálogo específico.
 *
 * @param {string} tipo - Clave del catálogo ("roles", "especialidades", "estadoUsuarios", etc.).
 * @returns {Array<Object>} Lista de registros del catálogo.
 */
export const obtenerCatalogo = (tipo) => {
    const config = MAPA_CATALOGOS[tipo];
    if (!config) {
        return [];
    }
    return [...config.coleccion];
};

/**
 * Crea un nuevo registro dentro del catálogo indicado validando que no se repita el nombre.
 *
 * Para el catálogo "tiposMovimiento" también se debe enviar el efecto ("Suma" o "Resta").
 *
 * @param {string} tipo - Clave del catálogo a modificar.
 * @param {Object} datos - Objeto con { nombre, descripcion } (y { efecto } en tiposMovimiento).
 * @returns {Object} Resultado { exito, registro, mensaje }.
 */
export const crearRegistroCatalogo = (tipo, datos) => {
    const config = MAPA_CATALOGOS[tipo];
    if (!config) {
        return { exito: false, registro: null, mensaje: "Catálogo no válido." };
    }

    const nombreLimpio = datos.nombre ? datos.nombre.trim() : "";
    if (!nombreLimpio) {
        return { exito: false, registro: null, mensaje: "El nombre es obligatorio." };
    }

    const existe = config.coleccion.some(
        (item) => item.nombre.toLowerCase() === nombreLimpio.toLowerCase()
    );
    if (existe) {
        return { exito: false, registro: null, mensaje: "Ya existe un registro con ese nombre." };
    }

    // Los tipos de movimiento necesitan un efecto válido sobre el stock
    if (tipo === "tiposMovimiento" && !EFECTOS_MOVIMIENTO.includes(datos.efecto)) {
        return { exito: false, registro: null, mensaje: "El efecto debe ser Suma o Resta." };
    }

    const nuevoRegistro = {
        id: generarSiguienteId(config.coleccion, config.prefijo),
        nombre: nombreLimpio,
        descripcion: datos.descripcion ? datos.descripcion.trim() : ""
    };

    if (tipo === "tiposMovimiento") {
        nuevoRegistro.efecto = datos.efecto;
    }

    config.coleccion.push(nuevoRegistro);

    return {
        exito: true,
        registro: nuevoRegistro,
        mensaje: "Registro creado correctamente."
    };
};

/**
 * Actualiza el nombre y la descripción de un elemento existente en un catálogo.
 *
 * @param {string} tipo - Clave del catálogo.
 * En "tiposMovimiento" también se puede cambiar el efecto, pero solo si el tipo
 * todavía no tiene movimientos registrados (cambiarlo alteraría el cálculo del stock).
 *
 * @param {string} id - Identificador del registro a editar.
 * @param {Object} datos - Nuevos valores { nombre, descripcion } (y { efecto } en tiposMovimiento).
 * @returns {Object} Resultado { exito, registro, mensaje }.
 */
export const actualizarRegistroCatalogo = (tipo, id, datos) => {
    const config = MAPA_CATALOGOS[tipo];
    if (!config) {
        return { exito: false, registro: null, mensaje: "Catálogo no válido." };
    }

    const indice = config.coleccion.findIndex((item) => item.id === id);
    if (indice === -1) {
        return { exito: false, registro: null, mensaje: "Registro no encontrado." };
    }

    const nombreLimpio = datos.nombre ? datos.nombre.trim() : "";
    if (!nombreLimpio) {
        return { exito: false, registro: null, mensaje: "El nombre es obligatorio." };
    }

    // Validaciones del efecto (solo aplican a los tipos de movimiento)
    if (tipo === "tiposMovimiento" && datos.efecto !== undefined) {
        if (!EFECTOS_MOVIMIENTO.includes(datos.efecto)) {
            return { exito: false, registro: null, mensaje: "El efecto debe ser Suma o Resta." };
        }

        if (datos.efecto !== config.coleccion[indice].efecto && buscarUso(config, id)) {
            return {
                exito: false,
                registro: null,
                mensaje: "No se puede cambiar el efecto: este tipo ya tiene movimientos registrados."
            };
        }
    }

    config.coleccion[indice] = {
        ...config.coleccion[indice],
        nombre: nombreLimpio,
        descripcion: datos.descripcion !== undefined ? datos.descripcion.trim() : config.coleccion[indice].descripcion
    };

    if (tipo === "tiposMovimiento" && datos.efecto !== undefined) {
        config.coleccion[indice].efecto = datos.efecto;
    }

    return {
        exito: true,
        registro: config.coleccion[indice],
        mensaje: "Registro actualizado correctamente."
    };
};

/**
 * Elimina un registro de un catálogo por su identificador.
 * No se puede eliminar si otros datos del sistema lo están usando
 * (por ejemplo, un rol asignado a un usuario o una unidad de medida de un consumible).
 *
 * @param {string} tipo - Clave del catálogo.
 * @param {string} id - Identificador del registro a eliminar.
 * @returns {Object} Resultado { exito, mensaje }.
 */
export const eliminarRegistroCatalogo = (tipo, id) => {
    const config = MAPA_CATALOGOS[tipo];
    if (!config) {
        return { exito: false, mensaje: "Catálogo no válido." };
    }

    const indice = config.coleccion.findIndex((item) => item.id === id);
    if (indice === -1) {
        return { exito: false, mensaje: "Registro no encontrado." };
    }

    // Se bloquea el borrado si el registro está en uso
    const uso = buscarUso(config, id);
    if (uso) {
        return {
            exito: false,
            mensaje: "No se puede eliminar: este registro está en uso en " + uso.nombre + "."
        };
    }

    config.coleccion.splice(indice, 1);

    return {
        exito: true,
        mensaje: "Registro eliminado correctamente."
    };
};