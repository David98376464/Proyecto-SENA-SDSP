import {
    dbMovimientos,
    dbConsumibles,
    dbTiposMovimiento,
    generarSiguienteId,
    obtenerFechaHoy
} from "./almacenMemoria";

/**
 * Enriquecimiento interno de un movimiento con el nombre del consumible,
 * el nombre del tipo de movimiento y su efecto ("Suma" o "Resta").
 *
 * @param {Object} movimiento - Registro crudo de dbMovimientos.
 * @returns {Object} Movimiento formateado.
 */
const formatearMovimiento = (movimiento) => {
    const consumible = dbConsumibles.find((c) => c.id === movimiento.consumibleId);
    const tipo = dbTiposMovimiento.find((t) => t.id === movimiento.tipoMovimientoId);

    return {
        ...movimiento,
        nombreConsumible: consumible ? consumible.nombre : "Consumible desconocido",
        nombreTipo: tipo ? tipo.nombre : "Sin tipo",
        efecto: tipo ? tipo.efecto : ""
    };
};

/**
 * Redondea un número a 2 decimales para evitar errores de la suma de decimales
 * (por ejemplo 0.1 + 0.2). Coincide con las cantidades DECIMAL(12,2) de la base de datos.
 *
 * @param {number} valor - Número a redondear.
 * @returns {number} Número con máximo 2 decimales.
 */
const redondear = (valor) => {
    return Math.round(valor * 100) / 100;
};

/**
 * Calcula cuánto cambia la cantidad de un consumible por un movimiento.
 * Si el tipo es "Suma" el cambio es positivo; si es "Resta", negativo.
 *
 * @param {Object} tipo - Tipo de movimiento (de dbTiposMovimiento).
 * @param {number} cantidad - Cantidad del movimiento (siempre positiva).
 * @returns {number} Cambio que se aplica a la cantidad del consumible.
 */
const calcularCambioStock = (tipo, cantidad) => {
    return tipo.efecto === "Suma" ? cantidad : -cantidad;
};

/**
 * Retorna todos los movimientos registrados.
 *
 * @returns {Array<Object>} Movimientos enriquecidos.
 */
export const obtenerMovimientos = () => {
    return dbMovimientos.map((movimiento) => formatearMovimiento(movimiento));
};

/**
 * Retorna los movimientos de un consumible específico.
 *
 * @param {string} consumibleId - ID del consumible (ej. "con_1").
 * @returns {Array<Object>} Movimientos del consumible.
 */
export const obtenerMovimientosPorConsumible = (consumibleId) => {
    return dbMovimientos
        .filter((m) => m.consumibleId === consumibleId)
        .map((movimiento) => formatearMovimiento(movimiento));
};

/**
 * Registra un movimiento y ajusta automáticamente la cantidad del consumible:
 * un tipo "Suma" (ej. Entrada) la aumenta y un tipo "Resta" (ej. Salida) la disminuye.
 *
 * Funcionamiento:
 * 1. Verifica que se enviaron el consumible y el tipo de movimiento y que ambos existan.
 * 2. Verifica que la cantidad sea un número mayor que cero.
 * 3. Calcula la cantidad nueva del consumible; si quedaría negativa, rechaza el movimiento.
 * 4. Actualiza la cantidad del consumible y guarda el movimiento (con la fecha de hoy si no se envía).
 *
 * @param {Object} datos - Objeto con { consumibleId, tipoMovimientoId, cantidad, fecha, observacion }.
 * @returns {Object} Resultado { exito, movimiento, mensaje }.
 */
export const crearMovimiento = (datos) => {
    if (!datos.consumibleId || !datos.tipoMovimientoId) {
        return {
            exito: false,
            movimiento: null,
            mensaje: "El consumible y el tipo de movimiento son obligatorios."
        };
    }

    const indiceConsumible = dbConsumibles.findIndex((c) => c.id === datos.consumibleId);
    if (indiceConsumible === -1) {
        return {
            exito: false,
            movimiento: null,
            mensaje: "El consumible indicado no existe."
        };
    }

    const tipo = dbTiposMovimiento.find((t) => t.id === datos.tipoMovimientoId);
    if (!tipo) {
        return {
            exito: false,
            movimiento: null,
            mensaje: "El tipo de movimiento indicado no existe."
        };
    }

    const cantidadNumerica = Number(datos.cantidad);
    if (isNaN(cantidadNumerica) || cantidadNumerica <= 0) {
        return {
            exito: false,
            movimiento: null,
            mensaje: "La cantidad debe ser un número mayor que cero."
        };
    }

    // Se calcula la cantidad que tendría el consumible después del movimiento
    const consumible = dbConsumibles[indiceConsumible];
    const cantidadNueva = redondear(consumible.cantidad + calcularCambioStock(tipo, cantidadNumerica));

    if (cantidadNueva < 0) {
        return {
            exito: false,
            movimiento: null,
            mensaje: "No hay suficiente cantidad disponible. Disponible: " + consumible.cantidad + "."
        };
    }

    // Se actualiza la cantidad del consumible
    dbConsumibles[indiceConsumible] = {
        ...consumible,
        cantidad: cantidadNueva
    };

    const nuevoMovimiento = {
        id: generarSiguienteId(dbMovimientos, "mov"),
        consumibleId: datos.consumibleId,
        tipoMovimientoId: datos.tipoMovimientoId,
        cantidad: cantidadNumerica,
        fecha: datos.fecha || obtenerFechaHoy(),
        observacion: datos.observacion ? datos.observacion.trim() : ""
    };

    dbMovimientos.push(nuevoMovimiento);

    return {
        exito: true,
        movimiento: formatearMovimiento(nuevoMovimiento),
        mensaje: "Movimiento registrado correctamente."
    };
};

/**
 * Actualiza un movimiento y corrige la cantidad de los consumibles afectados.
 *
 * Funcionamiento:
 * 1. Arma el movimiento con los datos nuevos (lo que no se envía se conserva).
 * 2. Revierte el efecto del movimiento anterior sobre su consumible
 *    y aplica el efecto del movimiento nuevo (puede ser sobre otro consumible).
 * 3. Si alguna de las cantidades resultantes quedara negativa, no se cambia nada.
 * 4. Si todo está bien, actualiza las cantidades y guarda el movimiento.
 *
 * @param {string} id - Identificador del movimiento (ej. "mov_1").
 * @param {Object} datos - Campos modificados.
 * @returns {Object} Resultado { exito, movimiento, mensaje }.
 */
export const actualizarMovimiento = (id, datos) => {
    const indice = dbMovimientos.findIndex((m) => m.id === id);
    if (indice === -1) {
        return {
            exito: false,
            movimiento: null,
            mensaje: "Movimiento no encontrado."
        };
    }

    const actual = dbMovimientos[indice];

    // Movimiento con los datos nuevos (todavía no se guarda)
    const nuevo = {
        consumibleId: datos.consumibleId !== undefined ? datos.consumibleId : actual.consumibleId,
        tipoMovimientoId: datos.tipoMovimientoId !== undefined ? datos.tipoMovimientoId : actual.tipoMovimientoId,
        cantidad: datos.cantidad !== undefined ? Number(datos.cantidad) : actual.cantidad,
        fecha: datos.fecha !== undefined ? datos.fecha : actual.fecha,
        observacion: datos.observacion !== undefined ? datos.observacion.trim() : actual.observacion
    };

    if (isNaN(nuevo.cantidad) || nuevo.cantidad <= 0) {
        return {
            exito: false,
            movimiento: null,
            mensaje: "La cantidad debe ser un número mayor que cero."
        };
    }

    // Consumible y tipo del movimiento anterior y del movimiento nuevo
    const indiceAnterior = dbConsumibles.findIndex((c) => c.id === actual.consumibleId);
    const indiceNuevo = dbConsumibles.findIndex((c) => c.id === nuevo.consumibleId);
    const tipoAnterior = dbTiposMovimiento.find((t) => t.id === actual.tipoMovimientoId);
    const tipoNuevo = dbTiposMovimiento.find((t) => t.id === nuevo.tipoMovimientoId);

    if (indiceAnterior === -1 || indiceNuevo === -1 || !tipoAnterior || !tipoNuevo) {
        return {
            exito: false,
            movimiento: null,
            mensaje: "El consumible o el tipo de movimiento indicado no existe."
        };
    }

    const consumibleAnterior = dbConsumibles[indiceAnterior];
    const consumibleNuevo = dbConsumibles[indiceNuevo];
    const cambioAnterior = calcularCambioStock(tipoAnterior, actual.cantidad);
    const cambioNuevo = calcularCambioStock(tipoNuevo, nuevo.cantidad);

    // Se calculan las cantidades finales de los consumibles afectados
    let cantidadFinalAnterior;
    let cantidadFinalNueva;

    if (indiceAnterior === indiceNuevo) {
        // Mismo consumible: se revierte el efecto viejo y se aplica el nuevo sobre la misma cantidad
        cantidadFinalAnterior = redondear(consumibleAnterior.cantidad - cambioAnterior + cambioNuevo);
        cantidadFinalNueva = cantidadFinalAnterior;
    } else {
        // Consumibles distintos: el anterior pierde el efecto viejo y el nuevo recibe el efecto nuevo
        cantidadFinalAnterior = redondear(consumibleAnterior.cantidad - cambioAnterior);
        cantidadFinalNueva = redondear(consumibleNuevo.cantidad + cambioNuevo);
    }

    if (cantidadFinalAnterior < 0 || cantidadFinalNueva < 0) {
        return {
            exito: false,
            movimiento: null,
            mensaje: "No hay suficiente cantidad disponible para aplicar este cambio."
        };
    }

    // Todo está correcto: se actualizan los consumibles y el movimiento
    dbConsumibles[indiceAnterior] = { ...consumibleAnterior, cantidad: cantidadFinalAnterior };
    dbConsumibles[indiceNuevo] = { ...consumibleNuevo, cantidad: cantidadFinalNueva };
    dbMovimientos[indice] = { ...actual, ...nuevo };

    return {
        exito: true,
        movimiento: formatearMovimiento(dbMovimientos[indice]),
        mensaje: "Movimiento actualizado correctamente."
    };
};

/**
 * Elimina un movimiento y devuelve el consumible a la cantidad que tenía antes de él
 * (si era una entrada se resta, si era una salida se suma).
 * Si al revertirlo la cantidad quedara negativa (porque ese material ya se usó),
 * no se permite eliminarlo.
 *
 * @param {string} id - Identificador del movimiento.
 * @returns {Object} Resultado { exito, mensaje }.
 */
export const eliminarMovimiento = (id) => {
    const indice = dbMovimientos.findIndex((m) => m.id === id);
    if (indice === -1) {
        return {
            exito: false,
            mensaje: "Movimiento no encontrado."
        };
    }

    const movimiento = dbMovimientos[indice];
    const indiceConsumible = dbConsumibles.findIndex((c) => c.id === movimiento.consumibleId);
    const tipo = dbTiposMovimiento.find((t) => t.id === movimiento.tipoMovimientoId);

    // Se revierte el efecto sobre el consumible (si todavía existe)
    if (indiceConsumible !== -1 && tipo) {
        const consumible = dbConsumibles[indiceConsumible];
        const cantidadRevertida = redondear(
            consumible.cantidad - calcularCambioStock(tipo, movimiento.cantidad)
        );

        if (cantidadRevertida < 0) {
            return {
                exito: false,
                mensaje: "No se puede eliminar: la cantidad del consumible quedaría negativa."
            };
        }

        dbConsumibles[indiceConsumible] = { ...consumible, cantidad: cantidadRevertida };
    }

    dbMovimientos.splice(indice, 1);

    return {
        exito: true,
        mensaje: "Movimiento eliminado correctamente."
    };
};