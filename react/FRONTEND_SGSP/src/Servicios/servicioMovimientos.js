import {
    dbMovimientos,
    dbConsumibles,
    dbTiposMovimiento,
    dbProyectos,
    generarSiguienteNumero,
    buscarPorId,
    buscarIndicePorNumero,
    obtenerNombre,
    armarClave,
    separarClave
} from "./almacenMemoria";

function buscarConsumible(idProyecto, numero) {
    const indice = buscarIndicePorNumero(dbConsumibles, idProyecto, numero);
    if (indice === -1) {
        return null;
    }
    return dbConsumibles[indice];
}

function aplicarEfecto(consumible, tipo, cantidad, signo) {
    let cambio = cantidad;
    if (tipo.efecto === "Resta") {
        cambio = -cantidad;
    }
    cambio = cambio * signo;
    consumible.cantidad = Math.max(0, consumible.cantidad + cambio);
}

function formatearMovimiento(movimiento) {
    const consumible = buscarConsumible(movimiento.idProyecto, movimiento.numeroConsumible);
    const tipo = buscarPorId(dbTiposMovimiento, movimiento.idTipoMovimiento);

    return {
        ...movimiento,
        clave: armarClave(movimiento.idProyecto, movimiento.numero),
        claveConsumible: armarClave(movimiento.idProyecto, movimiento.numeroConsumible),
        nombreConsumible: consumible ? consumible.nombre : "-",
        nombreProyecto: obtenerNombre(dbProyectos, movimiento.idProyecto),
        nombreTipo: tipo ? tipo.nombre : "-",
        efecto: tipo ? tipo.efecto : ""
    };
}

export function obtenerMovimientos() {
    const lista = [];
    for (let i = 0; i < dbMovimientos.length; i++) {
        lista.push(formatearMovimiento(dbMovimientos[i]));
    }
    return lista;
}

export function buscarTipoMovimientoPorEfecto(efecto) {
    for (let i = 0; i < dbTiposMovimiento.length; i++) {
        if (dbTiposMovimiento[i].efecto === efecto) {
            return { ...dbTiposMovimiento[i] };
        }
    }
    return null;
}

export function crearMovimiento(datos) {
    if (!datos.claveConsumible || !datos.idTipoMovimiento || !datos.fecha) {
        return { exito: false, movimiento: null, mensaje: "Completa el consumible, el tipo y la fecha." };
    }

    const cantidad = Number(datos.cantidad);
    if (!cantidad || cantidad <= 0) {
        return { exito: false, movimiento: null, mensaje: "La cantidad debe ser mayor que cero." };
    }

    const clave = separarClave(datos.claveConsumible);
    const consumible = buscarConsumible(clave.idProyecto, clave.numero);
    const tipo = buscarPorId(dbTiposMovimiento, datos.idTipoMovimiento);

    if (!consumible || !tipo) {
        return { exito: false, movimiento: null, mensaje: "El consumible o el tipo de movimiento no existen." };
    }

    const nuevo = {
        numero: generarSiguienteNumero(dbMovimientos, clave.idProyecto),
        idProyecto: clave.idProyecto,
        numeroConsumible: clave.numero,
        idTipoMovimiento: datos.idTipoMovimiento,
        cantidad: cantidad,
        fecha: datos.fecha,
        observacion: datos.observacion ? String(datos.observacion).trim() : ""
    };

    dbMovimientos.push(nuevo);
    aplicarEfecto(consumible, tipo, cantidad, 1);

    return { exito: true, movimiento: formatearMovimiento(nuevo), mensaje: "Movimiento registrado correctamente." };
}

export function actualizarMovimiento(idProyecto, numero, datos) {
    const indice = buscarIndicePorNumero(dbMovimientos, idProyecto, numero);

    if (indice === -1) {
        return { exito: false, movimiento: null, mensaje: "Movimiento no encontrado." };
    }

    if (!datos.claveConsumible || !datos.idTipoMovimiento || !datos.fecha) {
        return { exito: false, movimiento: null, mensaje: "Completa el consumible, el tipo y la fecha." };
    }

    const cantidad = Number(datos.cantidad);
    if (!cantidad || cantidad <= 0) {
        return { exito: false, movimiento: null, mensaje: "La cantidad debe ser mayor que cero." };
    }

    const actual = dbMovimientos[indice];

    const consumibleAnterior = buscarConsumible(actual.idProyecto, actual.numeroConsumible);
    const tipoAnterior = buscarPorId(dbTiposMovimiento, actual.idTipoMovimiento);
    if (consumibleAnterior && tipoAnterior) {
        aplicarEfecto(consumibleAnterior, tipoAnterior, actual.cantidad, -1);
    }

    const clave = separarClave(datos.claveConsumible);
    if (clave.idProyecto !== actual.idProyecto) {
        actual.numero = generarSiguienteNumero(dbMovimientos, clave.idProyecto);
        actual.idProyecto = clave.idProyecto;
    }
    actual.numeroConsumible = clave.numero;
    actual.idTipoMovimiento = datos.idTipoMovimiento;
    actual.cantidad = cantidad;
    actual.fecha = datos.fecha;
    actual.observacion = datos.observacion ? String(datos.observacion).trim() : "";

    const consumibleNuevo = buscarConsumible(actual.idProyecto, actual.numeroConsumible);
    const tipoNuevo = buscarPorId(dbTiposMovimiento, actual.idTipoMovimiento);
    if (consumibleNuevo && tipoNuevo) {
        aplicarEfecto(consumibleNuevo, tipoNuevo, actual.cantidad, 1);
    }

    return { exito: true, movimiento: formatearMovimiento(actual), mensaje: "Movimiento actualizado correctamente." };
}

export function eliminarMovimiento(idProyecto, numero) {
    const indice = buscarIndicePorNumero(dbMovimientos, idProyecto, numero);

    if (indice === -1) {
        return { exito: false, mensaje: "Movimiento no encontrado." };
    }

    const actual = dbMovimientos[indice];
    const consumible = buscarConsumible(actual.idProyecto, actual.numeroConsumible);
    const tipo = buscarPorId(dbTiposMovimiento, actual.idTipoMovimiento);
    if (consumible && tipo) {
        aplicarEfecto(consumible, tipo, actual.cantidad, -1);
    }

    dbMovimientos.splice(indice, 1);

    return { exito: true, mensaje: "Movimiento eliminado correctamente." };
}
