import {
    dbHerramientas,
    dbProyectos,
    generarSiguienteNumero,
    buscarPorId,
    buscarIndicePorNumero,
    obtenerNombre,
    armarClave
} from "./almacenMemoria";
import { ESTADOS_HERRAMIENTA } from "../Utilidades/utilidades";

function formatearHerramienta(herramienta) {
    return {
        ...herramienta,
        clave: armarClave(herramienta.idProyecto, herramienta.numero),
        nombreProyecto: obtenerNombre(dbProyectos, herramienta.idProyecto)
    };
}

export function obtenerHerramientas() {
    const lista = [];
    for (let i = 0; i < dbHerramientas.length; i++) {
        lista.push(formatearHerramienta(dbHerramientas[i]));
    }
    return lista;
}

export function crearHerramienta(datos) {
    const nombre = datos.nombre ? String(datos.nombre).trim() : "";

    if (!nombre || !datos.idProyecto || !datos.estado) {
        return { exito: false, herramienta: null, mensaje: "Completa el nombre, el proyecto y el estado." };
    }

    if (!ESTADOS_HERRAMIENTA.includes(datos.estado)) {
        return { exito: false, herramienta: null, mensaje: "El estado no es válido." };
    }

    if (!buscarPorId(dbProyectos, datos.idProyecto)) {
        return { exito: false, herramienta: null, mensaje: "El proyecto no existe." };
    }

    const nueva = {
        numero: generarSiguienteNumero(dbHerramientas, datos.idProyecto),
        idProyecto: datos.idProyecto,
        nombre: nombre,
        serial: datos.serial ? String(datos.serial).trim() : "",
        estado: datos.estado,
        descripcion: datos.descripcion ? String(datos.descripcion).trim() : "",
        icono: "🔧"
    };

    dbHerramientas.push(nueva);

    return { exito: true, herramienta: formatearHerramienta(nueva), mensaje: "Herramienta creada correctamente." };
}

export function actualizarHerramienta(idProyecto, numero, datos) {
    const indice = buscarIndicePorNumero(dbHerramientas, idProyecto, numero);

    if (indice === -1) {
        return { exito: false, herramienta: null, mensaje: "Herramienta no encontrada." };
    }

    const nombre = datos.nombre ? String(datos.nombre).trim() : "";
    if (!nombre || !datos.idProyecto || !datos.estado) {
        return { exito: false, herramienta: null, mensaje: "Completa el nombre, el proyecto y el estado." };
    }

    const actual = dbHerramientas[indice];
    actual.nombre = nombre;
    actual.serial = datos.serial ? String(datos.serial).trim() : "";
    actual.estado = datos.estado;
    actual.descripcion = datos.descripcion ? String(datos.descripcion).trim() : "";

    if (datos.idProyecto !== actual.idProyecto) {
        actual.numero = generarSiguienteNumero(dbHerramientas, datos.idProyecto);
        actual.idProyecto = datos.idProyecto;
    }

    return { exito: true, herramienta: formatearHerramienta(actual), mensaje: "Herramienta actualizada correctamente." };
}

export function eliminarHerramienta(idProyecto, numero) {
    const indice = buscarIndicePorNumero(dbHerramientas, idProyecto, numero);

    if (indice === -1) {
        return { exito: false, mensaje: "Herramienta no encontrada." };
    }

    dbHerramientas.splice(indice, 1);

    return { exito: true, mensaje: "Herramienta eliminada correctamente." };
}
