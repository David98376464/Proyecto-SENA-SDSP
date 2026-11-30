import {
    dbConsumibles,
    dbMovimientos,
    dbProyectos,
    dbUnidadesMedida,
    generarSiguienteNumero,
    buscarPorId,
    buscarIndicePorNumero,
    obtenerNombre,
    armarClave
} from "./almacenMemoria";
import { crearMovimiento, buscarTipoMovimientoPorEfecto } from "./servicioMovimientos";
import { obtenerFechaHoy } from "../Utilidades/utilidades";

export function calcularEstadoStock(cantidad) {
    if (Number(cantidad) <= 0) {
        return "Agotado";
    }
    return "Disponible";
}

function formatearConsumible(consumible) {
    return {
        ...consumible,
        clave: armarClave(consumible.idProyecto, consumible.numero),
        nombreProyecto: obtenerNombre(dbProyectos, consumible.idProyecto),
        nombreUnidad: obtenerNombre(dbUnidadesMedida, consumible.idUnidadMedida),
        estadoStock: calcularEstadoStock(consumible.cantidad)
    };
}

export function obtenerConsumibles() {
    const lista = [];
    for (let i = 0; i < dbConsumibles.length; i++) {
        lista.push(formatearConsumible(dbConsumibles[i]));
    }
    return lista;
}

export function obtenerConsumiblesPorProyecto(idProyecto) {
    const lista = [];
    for (let i = 0; i < dbConsumibles.length; i++) {
        if (dbConsumibles[i].idProyecto === idProyecto) {
            lista.push(formatearConsumible(dbConsumibles[i]));
        }
    }
    return lista;
}

export function obtenerConsumiblesDeProyectos(idsProyectos) {
    const lista = [];
    for (let i = 0; i < dbConsumibles.length; i++) {
        if (idsProyectos.includes(dbConsumibles[i].idProyecto)) {
            lista.push(formatearConsumible(dbConsumibles[i]));
        }
    }
    return lista;
}

export function obtenerOpcionesConsumibles() {
    const opciones = [];
    for (let i = 0; i < dbConsumibles.length; i++) {
        const c = dbConsumibles[i];
        opciones.push({
            id: armarClave(c.idProyecto, c.numero),
            nombre: c.nombre + " (" + obtenerNombre(dbProyectos, c.idProyecto) + ")"
        });
    }
    return opciones;
}

export function contarConsumiblesPorEstado(consumibles, estadoStock) {
    let total = 0;
    for (let i = 0; i < consumibles.length; i++) {
        if (consumibles[i].estadoStock === estadoStock) {
            total = total + 1;
        }
    }
    return total;
}

export function crearConsumible(datos) {
    const nombre = datos.nombre ? datos.nombre.trim() : "";
    const cantidad = Number(datos.cantidad);

    if (!nombre || !datos.idProyecto || datos.cantidad === "" || datos.cantidad === undefined || cantidad < 0 || !datos.idUnidadMedida) {
        return { exito: false, consumible: null, mensaje: "Completa el material, el proyecto, una cantidad válida y la unidad de medida." };
    }

    if (!buscarPorId(dbProyectos, datos.idProyecto)) {
        return { exito: false, consumible: null, mensaje: "El proyecto no existe." };
    }

    const nuevo = {
        numero: generarSiguienteNumero(dbConsumibles, datos.idProyecto),
        idProyecto: datos.idProyecto,
        nombre: nombre,
        descripcion: datos.descripcion && datos.descripcion.trim() ? datos.descripcion.trim() : "Sin descripción",
        categoria: datos.categoria && datos.categoria.trim() ? datos.categoria.trim() : "General",
        cantidad: cantidad,
        idUnidadMedida: datos.idUnidadMedida,
        icono: "📦"
    };

    dbConsumibles.push(nuevo);

    return { exito: true, consumible: formatearConsumible(nuevo), mensaje: "Material creado correctamente." };
}

export function actualizarConsumible(idProyecto, numero, datos) {
    const indice = buscarIndicePorNumero(dbConsumibles, idProyecto, numero);

    if (indice === -1) {
        return { exito: false, consumible: null, mensaje: "Material no encontrado." };
    }

    const actual = dbConsumibles[indice];

    if (datos.nombre !== undefined) {
        if (!datos.nombre.trim()) {
            return { exito: false, consumible: null, mensaje: "El nombre del material es obligatorio." };
        }
        actual.nombre = datos.nombre.trim();
    }
    if (datos.cantidad !== undefined) {
        if (Number(datos.cantidad) < 0) {
            return { exito: false, consumible: null, mensaje: "La cantidad no puede ser negativa." };
        }
        actual.cantidad = Number(datos.cantidad);
    }
    if (datos.descripcion !== undefined) {
        actual.descripcion = datos.descripcion.trim() ? datos.descripcion.trim() : "Sin descripción";
    }
    if (datos.categoria !== undefined && datos.categoria.trim()) {
        actual.categoria = datos.categoria.trim();
    }
    if (datos.idUnidadMedida !== undefined) {
        actual.idUnidadMedida = datos.idUnidadMedida;
    }

    if (datos.idProyecto !== undefined && datos.idProyecto !== actual.idProyecto) {
        const idAnterior = actual.idProyecto;
        const numeroAnterior = actual.numero;
        const numeroNuevo = generarSiguienteNumero(dbConsumibles, datos.idProyecto);

        for (let i = 0; i < dbMovimientos.length; i++) {
            if (dbMovimientos[i].idProyecto === idAnterior && dbMovimientos[i].numeroConsumible === numeroAnterior) {
                dbMovimientos[i].numero = generarSiguienteNumero(dbMovimientos, datos.idProyecto);
                dbMovimientos[i].idProyecto = datos.idProyecto;
                dbMovimientos[i].numeroConsumible = numeroNuevo;
            }
        }

        actual.numero = numeroNuevo;
        actual.idProyecto = datos.idProyecto;
    }

    return { exito: true, consumible: formatearConsumible(actual), mensaje: "Material actualizado correctamente." };
}

export function eliminarConsumible(idProyecto, numero) {
    const indice = buscarIndicePorNumero(dbConsumibles, idProyecto, numero);

    if (indice === -1) {
        return { exito: false, mensaje: "Material no encontrado." };
    }

    for (let i = dbMovimientos.length - 1; i >= 0; i--) {
        if (dbMovimientos[i].idProyecto === idProyecto && dbMovimientos[i].numeroConsumible === numero) {
            dbMovimientos.splice(i, 1);
        }
    }

    dbConsumibles.splice(indice, 1);

    return { exito: true, mensaje: "Material eliminado correctamente." };
}

export function registrarUsoConsumible(idProyecto, numero, cantidadUsada, nombreUsuario) {
    const indice = buscarIndicePorNumero(dbConsumibles, idProyecto, numero);

    if (indice === -1) {
        return { exito: false, mensaje: "Material no encontrado." };
    }

    const consumible = dbConsumibles[indice];
    const cantidad = Number(cantidadUsada);

    if (!Number.isFinite(cantidad) || cantidad <= 0 || cantidad > consumible.cantidad) {
        return { exito: false, mensaje: "Escribe una cantidad válida que no supere lo disponible." };
    }

    const tipoSalida = buscarTipoMovimientoPorEfecto("Resta");

    if (tipoSalida) {
        return crearMovimiento({
            claveConsumible: armarClave(idProyecto, numero),
            idTipoMovimiento: tipoSalida.id,
            cantidad: cantidad,
            fecha: obtenerFechaHoy(),
            observacion: "Uso registrado por " + nombreUsuario
        });
    }

    consumible.cantidad = consumible.cantidad - cantidad;
    return { exito: true, mensaje: "Uso registrado correctamente." };
}
