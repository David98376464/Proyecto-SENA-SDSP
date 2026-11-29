import {
    dbConsumibles,
    dbUnidades,
    dbProyectos,
    dbMovimientos,
    generarSiguienteId,
    extraerRegistros
} from "./almacenMemoria";

/**
 * Enriquecimiento interno de un consumible con el nombre de su unidad de medida
 * y del proyecto al que pertenece.
 *
 * @param {Object} consumible - Registro crudo de dbConsumibles.
 * @returns {Object} Consumible formateado.
 */
const formatearConsumible = (consumible) => {
    const unidad = dbUnidades.find((u) => u.id === consumible.unidadId);
    const proyecto = dbProyectos.find((p) => p.id === consumible.proyectoId);

    return {
        ...consumible,
        nombreUnidad: unidad ? unidad.nombre : "Sin unidad",
        nombreProyecto: proyecto ? proyecto.nombre : "Sin proyecto"
    };
};

/**
 * Retorna la lista completa de consumibles registrados.
 *
 * @returns {Array<Object>} Consumibles enriquecidos.
 */
export const obtenerConsumibles = () => {
    return dbConsumibles.map((item) => formatearConsumible(item));
};

/**
 * Retorna los consumibles asignados a un proyecto específico.
 *
 * @param {string} proyectoId - ID del proyecto.
 * @returns {Array<Object>} Consumibles filtrados.
 */
export const obtenerConsumiblesPorProyecto = (proyectoId) => {
    return dbConsumibles
        .filter((c) => c.proyectoId === proyectoId)
        .map((item) => formatearConsumible(item));
};

/**
 * Crea un nuevo consumible validando cantidad numérica no negativa.
 *
 * @param {Object} datos - Datos del consumible.
 * @returns {Object} Resultado { exito, consumible, mensaje }.
 */
export const crearConsumible = (datos) => {
    const nombreLimpio = datos.nombre ? datos.nombre.trim() : "";
    const cantidadNumerica = Number(datos.cantidad);

    if (!nombreLimpio || !datos.unidadId || !datos.proyectoId) {
        return {
            exito: false,
            consumible: null,
            mensaje: "El nombre, la unidad de medida y el proyecto son obligatorios."
        };
    }

    if (isNaN(cantidadNumerica) || cantidadNumerica < 0) {
        return {
            exito: false,
            consumible: null,
            mensaje: "La cantidad debe ser un número mayor o igual a cero."
        };
    }

    const nuevoConsumible = {
        id: generarSiguienteId(dbConsumibles, "con"),
        nombre: nombreLimpio,
        descripcion: datos.descripcion ? datos.descripcion.trim() : "",
        cantidad: cantidadNumerica,
        unidadId: datos.unidadId,
        proyectoId: datos.proyectoId
    };

    dbConsumibles.push(nuevoConsumible);

    return {
        exito: true,
        consumible: formatearConsumible(nuevoConsumible),
        mensaje: "Consumible registrado correctamente."
    };
};

/**
 * Actualiza los datos o la cantidad disponible de un consumible.
 *
 * @param {string} id - Identificador del consumible (ej. "con_1").
 * @param {Object} datos - Campos modificados.
 * @returns {Object} Resultado { exito, consumible, mensaje }.
 */
export const actualizarConsumible = (id, datos) => {
    const indice = dbConsumibles.findIndex((c) => c.id === id);
    if (indice === -1) {
        return {
            exito: false,
            consumible: null,
            mensaje: "Consumible no encontrado."
        };
    }

    const actual = dbConsumibles[indice];
    const nuevaCantidad = datos.cantidad !== undefined ? Number(datos.cantidad) : actual.cantidad;

    if (isNaN(nuevaCantidad) || nuevaCantidad < 0) {
        return {
            exito: false,
            consumible: null,
            mensaje: "La cantidad debe ser un número mayor o igual a cero."
        };
    }

    dbConsumibles[indice] = {
        ...actual,
        nombre: datos.nombre !== undefined ? datos.nombre.trim() : actual.nombre,
        descripcion: datos.descripcion !== undefined ? datos.descripcion.trim() : actual.descripcion,
        cantidad: nuevaCantidad,
        unidadId: datos.unidadId !== undefined ? datos.unidadId : actual.unidadId,
        proyectoId: datos.proyectoId !== undefined ? datos.proyectoId : actual.proyectoId
    };

    return {
        exito: true,
        consumible: formatearConsumible(dbConsumibles[indice]),
        mensaje: "Consumible actualizado correctamente."
    };
};

/**
 * Elimina un consumible de la colección en memoria junto con todos sus movimientos
 * (entradas y salidas), porque un movimiento no tiene sentido sin su consumible.
 *
 * @param {string} id - Identificador del consumible.
 * @returns {Object} Resultado { exito, mensaje }.
 */
export const eliminarConsumible = (id) => {
    const indice = dbConsumibles.findIndex((c) => c.id === id);
    if (indice === -1) {
        return {
            exito: false,
            mensaje: "Consumible no encontrado."
        };
    }

    // Se eliminan también los movimientos de este consumible
    extraerRegistros(dbMovimientos, (m) => m.consumibleId === id);

    dbConsumibles.splice(indice, 1);

    return {
        exito: true,
        mensaje: "Consumible eliminado correctamente."
    };
};