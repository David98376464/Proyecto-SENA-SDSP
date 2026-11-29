import {
    dbHerramientas,
    dbProyectos,
    generarSiguienteId
} from "./almacenMemoria";

/**
 * Valores permitidos para el estado de una herramienta.
 */
export const ESTADOS_HERRAMIENTA = ["Disponible", "En uso", "En mantenimiento"];

/**
 * Enriquecimiento interno de una herramienta con el nombre del proyecto
 * donde se encuentra.
 *
 * @param {Object} herramienta - Registro crudo de dbHerramientas.
 * @returns {Object} Herramienta formateada.
 */
const formatearHerramienta = (herramienta) => {
    const proyecto = dbProyectos.find((p) => p.id === herramienta.proyectoId);

    return {
        ...herramienta,
        nombreProyecto: proyecto ? proyecto.nombre : "Sin proyecto"
    };
};

/**
 * Retorna todas las herramientas registradas.
 *
 * @returns {Array<Object>} Herramientas enriquecidas.
 */
export const obtenerHerramientas = () => {
    return dbHerramientas.map((herramienta) => formatearHerramienta(herramienta));
};

/**
 * Retorna las herramientas que se encuentran en un proyecto específico.
 *
 * @param {string} proyectoId - ID del proyecto (ej. "pro_1").
 * @returns {Array<Object>} Herramientas del proyecto.
 */
export const obtenerHerramientasPorProyecto = (proyectoId) => {
    return dbHerramientas
        .filter((h) => h.proyectoId === proyectoId)
        .map((herramienta) => formatearHerramienta(herramienta));
};

/**
 * Registra una nueva herramienta.
 *
 * Funcionamiento:
 * 1. Verifica que el nombre y el proyecto estén presentes.
 * 2. Verifica que el proyecto exista.
 * 3. Verifica que el estado sea válido (si no se envía, queda "Disponible").
 * 4. Crea la herramienta con un ID nuevo.
 *
 * @param {Object} datos - Objeto con { nombre, serial, descripcion, estado, proyectoId }.
 * @returns {Object} Resultado { exito, herramienta, mensaje }.
 */
export const crearHerramienta = (datos) => {
    const nombreLimpio = datos.nombre ? datos.nombre.trim() : "";

    if (!nombreLimpio || !datos.proyectoId) {
        return {
            exito: false,
            herramienta: null,
            mensaje: "El nombre y el proyecto son obligatorios."
        };
    }

    if (!dbProyectos.some((p) => p.id === datos.proyectoId)) {
        return {
            exito: false,
            herramienta: null,
            mensaje: "El proyecto indicado no existe."
        };
    }

    const estado = datos.estado || "Disponible";
    if (!ESTADOS_HERRAMIENTA.includes(estado)) {
        return {
            exito: false,
            herramienta: null,
            mensaje: "El estado debe ser Disponible, En uso o En mantenimiento."
        };
    }

    const nuevaHerramienta = {
        id: generarSiguienteId(dbHerramientas, "her"),
        nombre: nombreLimpio,
        serial: datos.serial ? datos.serial.trim() : "",
        descripcion: datos.descripcion ? datos.descripcion.trim() : "",
        estado: estado,
        proyectoId: datos.proyectoId
    };

    dbHerramientas.push(nuevaHerramienta);

    return {
        exito: true,
        herramienta: formatearHerramienta(nuevaHerramienta),
        mensaje: "Herramienta registrada correctamente."
    };
};

/**
 * Actualiza los datos de una herramienta existente.
 *
 * @param {string} id - Identificador de la herramienta (ej. "her_1").
 * @param {Object} datos - Campos modificados.
 * @returns {Object} Resultado { exito, herramienta, mensaje }.
 */
export const actualizarHerramienta = (id, datos) => {
    const indice = dbHerramientas.findIndex((h) => h.id === id);
    if (indice === -1) {
        return {
            exito: false,
            herramienta: null,
            mensaje: "Herramienta no encontrada."
        };
    }

    // Si se envía un nombre nuevo no puede quedar vacío
    if (datos.nombre !== undefined && datos.nombre.trim() === "") {
        return {
            exito: false,
            herramienta: null,
            mensaje: "El nombre no puede estar vacío."
        };
    }

    // Si se envía un proyecto nuevo debe existir
    if (datos.proyectoId !== undefined && !dbProyectos.some((p) => p.id === datos.proyectoId)) {
        return {
            exito: false,
            herramienta: null,
            mensaje: "El proyecto indicado no existe."
        };
    }

    // Si se envía un estado nuevo debe ser válido
    if (datos.estado !== undefined && !ESTADOS_HERRAMIENTA.includes(datos.estado)) {
        return {
            exito: false,
            herramienta: null,
            mensaje: "El estado debe ser Disponible, En uso o En mantenimiento."
        };
    }

    const actual = dbHerramientas[indice];

    dbHerramientas[indice] = {
        ...actual,
        nombre: datos.nombre !== undefined ? datos.nombre.trim() : actual.nombre,
        serial: datos.serial !== undefined ? datos.serial.trim() : actual.serial,
        descripcion: datos.descripcion !== undefined ? datos.descripcion.trim() : actual.descripcion,
        estado: datos.estado !== undefined ? datos.estado : actual.estado,
        proyectoId: datos.proyectoId !== undefined ? datos.proyectoId : actual.proyectoId
    };

    return {
        exito: true,
        herramienta: formatearHerramienta(dbHerramientas[indice]),
        mensaje: "Herramienta actualizada correctamente."
    };
};

/**
 * Elimina una herramienta de la colección en memoria.
 *
 * @param {string} id - Identificador de la herramienta.
 * @returns {Object} Resultado { exito, mensaje }.
 */
export const eliminarHerramienta = (id) => {
    const indice = dbHerramientas.findIndex((h) => h.id === id);
    if (indice === -1) {
        return {
            exito: false,
            mensaje: "Herramienta no encontrada."
        };
    }

    dbHerramientas.splice(indice, 1);

    return {
        exito: true,
        mensaje: "Herramienta eliminada correctamente."
    };
};