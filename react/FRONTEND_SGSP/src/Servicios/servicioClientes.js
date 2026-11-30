import {
    dbClientes,
    dbEstadosCliente,
    dbProyectos,
    generarSiguienteId,
    buscarPorId,
    buscarIndicePorId,
    obtenerNombre
} from "./almacenMemoria";

const ESTADO_ACTIVO = "estCli_1";

function formatearCliente(cliente) {
    return {
        ...cliente,
        nombreEstado: obtenerNombre(dbEstadosCliente, cliente.idEstadoCliente),
        esActivo: cliente.idEstadoCliente === ESTADO_ACTIVO
    };
}

export function obtenerClientes() {
    const lista = [];
    for (let i = 0; i < dbClientes.length; i++) {
        lista.push(formatearCliente(dbClientes[i]));
    }
    return lista;
}

export function obtenerClientePorId(id) {
    const cliente = buscarPorId(dbClientes, id);
    if (!cliente) {
        return null;
    }
    return formatearCliente(cliente);
}

export function crearCliente(datos) {
    const nombre = datos.nombre ? String(datos.nombre).trim() : "";

    if (!nombre) {
        return { exito: false, cliente: null, mensaje: "El nombre del cliente es obligatorio." };
    }

    let idEstado = datos.idEstadoCliente;
    if (!idEstado && dbEstadosCliente.length > 0) {
        idEstado = dbEstadosCliente[0].id;
    }
    if (!idEstado) {
        return { exito: false, cliente: null, mensaje: "El estado del cliente es obligatorio." };
    }

    const nuevo = {
        id: generarSiguienteId(dbClientes, "cli"),
        nombre: nombre,
        documento: datos.documento ? String(datos.documento).trim() : "",
        contacto: datos.contacto ? String(datos.contacto).trim() : "",
        correo: datos.correo ? String(datos.correo).trim() : "",
        telefono: datos.telefono ? String(datos.telefono).trim() : "",
        idEstadoCliente: idEstado
    };

    dbClientes.push(nuevo);

    return { exito: true, cliente: formatearCliente(nuevo), mensaje: "Cliente creado correctamente." };
}

export function actualizarCliente(id, datos) {
    const indice = buscarIndicePorId(dbClientes, id);

    if (indice === -1) {
        return { exito: false, cliente: null, mensaje: "Cliente no encontrado." };
    }

    const nombre = datos.nombre ? String(datos.nombre).trim() : "";
    if (!nombre) {
        return { exito: false, cliente: null, mensaje: "El nombre del cliente es obligatorio." };
    }

    const actual = dbClientes[indice];
    actual.nombre = nombre;
    actual.documento = datos.documento ? String(datos.documento).trim() : "";
    actual.contacto = datos.contacto ? String(datos.contacto).trim() : "";
    actual.correo = datos.correo ? String(datos.correo).trim() : "";
    actual.telefono = datos.telefono ? String(datos.telefono).trim() : "";

    if (datos.idEstadoCliente) {
        actual.idEstadoCliente = datos.idEstadoCliente;
    }

    return { exito: true, cliente: formatearCliente(actual), mensaje: "Cliente actualizado correctamente." };
}

export function eliminarCliente(id) {
    const indice = buscarIndicePorId(dbClientes, id);

    if (indice === -1) {
        return { exito: false, mensaje: "Cliente no encontrado." };
    }

    for (let i = 0; i < dbProyectos.length; i++) {
        if (dbProyectos[i].idCliente === id) {
            return { exito: false, mensaje: "No se puede eliminar: este cliente está en uso en Proyectos." };
        }
    }

    dbClientes.splice(indice, 1);

    return { exito: true, mensaje: "Cliente eliminado correctamente." };
}
