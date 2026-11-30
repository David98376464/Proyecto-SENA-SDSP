import {
    dbRoles,
    dbEspecialidades,
    dbEstadosCliente,
    dbEstadosProyecto,
    dbEstadosTarea,
    dbEstadosUsuario,
    dbUnidadesMedida,
    dbTiposMovimiento,
    dbUsuarios,
    dbClientes,
    dbProyectos,
    dbTareas,
    dbConsumibles,
    dbMovimientos,
    generarSiguienteId,
    buscarIndicePorId,
    obtenerNombre,
    buscarPorId
} from "./almacenMemoria";

const CATALOGOS = {
    roles: {
        lista: dbRoles,
        prefijo: "Rol",
        usadoEn: [{ lista: dbUsuarios, campo: "idRol", nombre: "Usuarios" }]
    },
    especialidades: {
        lista: dbEspecialidades,
        prefijo: "Esp",
        usadoEn: [{ lista: dbUsuarios, campo: "idEspecialidad", nombre: "Usuarios" }]
    },
    estadosCliente: {
        lista: dbEstadosCliente,
        prefijo: "estCli",
        usadoEn: [{ lista: dbClientes, campo: "idEstadoCliente", nombre: "Clientes" }]
    },
    estadosProyecto: {
        lista: dbEstadosProyecto,
        prefijo: "EstPro",
        usadoEn: [{ lista: dbProyectos, campo: "idEstadoProyecto", nombre: "Proyectos" }]
    },
    estadosTarea: {
        lista: dbEstadosTarea,
        prefijo: "EstTar",
        usadoEn: [{ lista: dbTareas, campo: "idEstadoTarea", nombre: "Tareas" }]
    },
    estadosUsuario: {
        lista: dbEstadosUsuario,
        prefijo: "EstUsr",
        usadoEn: [{ lista: dbUsuarios, campo: "idEstadoUsuario", nombre: "Usuarios" }]
    },
    unidadesMedida: {
        lista: dbUnidadesMedida,
        prefijo: "Um",
        usadoEn: [{ lista: dbConsumibles, campo: "idUnidadMedida", nombre: "Consumibles" }]
    },
    tiposMovimiento: {
        lista: dbTiposMovimiento,
        prefijo: "TipMov",
        usadoEn: [{ lista: dbMovimientos, campo: "idTipoMovimiento", nombre: "Movimientos" }]
    }
};

export function obtenerCatalogo(nombreCatalogo) {
    const lista = CATALOGOS[nombreCatalogo].lista;
    const copia = [];
    for (let i = 0; i < lista.length; i++) {
        copia.push({ ...lista[i] });
    }
    return copia;
}

export function buscarEnCatalogo(nombreCatalogo, id) {
    const registro = buscarPorId(CATALOGOS[nombreCatalogo].lista, id);
    if (registro) {
        return { ...registro };
    }
    return null;
}

export function nombreDeCatalogo(nombreCatalogo, id) {
    return obtenerNombre(CATALOGOS[nombreCatalogo].lista, id);
}

export function crearCatalogo(nombreCatalogo, datos) {
    const catalogo = CATALOGOS[nombreCatalogo];
    const nombreLimpio = datos.nombre ? String(datos.nombre).trim() : "";

    if (!nombreLimpio) {
        return { exito: false, registro: null, mensaje: "El nombre es obligatorio." };
    }

    const nuevo = {
        id: generarSiguienteId(catalogo.lista, catalogo.prefijo),
        nombre: nombreLimpio,
        descripcion: datos.descripcion ? String(datos.descripcion).trim() : ""
    };

    if (nombreCatalogo === "tiposMovimiento") {
        if (datos.efecto !== "Suma" && datos.efecto !== "Resta") {
            return { exito: false, registro: null, mensaje: "El efecto debe ser Suma o Resta." };
        }
        nuevo.efecto = datos.efecto;
    }

    catalogo.lista.push(nuevo);

    return { exito: true, registro: { ...nuevo }, mensaje: "Registro creado correctamente." };
}

export function actualizarCatalogo(nombreCatalogo, id, datos) {
    const catalogo = CATALOGOS[nombreCatalogo];
    const indice = buscarIndicePorId(catalogo.lista, id);

    if (indice === -1) {
        return { exito: false, registro: null, mensaje: "Registro no encontrado." };
    }

    const nombreLimpio = datos.nombre ? String(datos.nombre).trim() : "";
    if (!nombreLimpio) {
        return { exito: false, registro: null, mensaje: "El nombre es obligatorio." };
    }

    const actual = catalogo.lista[indice];
    actual.nombre = nombreLimpio;
    actual.descripcion = datos.descripcion ? String(datos.descripcion).trim() : "";

    if (nombreCatalogo === "tiposMovimiento") {
        if (datos.efecto !== "Suma" && datos.efecto !== "Resta") {
            return { exito: false, registro: null, mensaje: "El efecto debe ser Suma o Resta." };
        }
        actual.efecto = datos.efecto;
    }

    return { exito: true, registro: { ...actual }, mensaje: "Registro actualizado correctamente." };
}

export function eliminarCatalogo(nombreCatalogo, id) {
    const catalogo = CATALOGOS[nombreCatalogo];
    const indice = buscarIndicePorId(catalogo.lista, id);

    if (indice === -1) {
        return { exito: false, mensaje: "Registro no encontrado." };
    }

    for (let i = 0; i < catalogo.usadoEn.length; i++) {
        const uso = catalogo.usadoEn[i];
        for (let j = 0; j < uso.lista.length; j++) {
            if (uso.lista[j][uso.campo] === id) {
                return { exito: false, mensaje: "No se puede eliminar: está en uso en " + uso.nombre + "." };
            }
        }
    }

    catalogo.lista.splice(indice, 1);

    return { exito: true, mensaje: "Registro eliminado correctamente." };
}

export function serviciosDeCatalogo(nombreCatalogo) {
    return {
        obtener: () => obtenerCatalogo(nombreCatalogo),
        crear: (datos) => crearCatalogo(nombreCatalogo, datos),
        actualizar: (registro, datos) => actualizarCatalogo(nombreCatalogo, registro.id, datos),
        eliminar: (registro) => eliminarCatalogo(nombreCatalogo, registro.id)
    };
}
