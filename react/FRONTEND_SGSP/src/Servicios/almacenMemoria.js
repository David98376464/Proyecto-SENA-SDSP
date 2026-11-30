import {
    rolesIniciales,
    especialidadesIniciales,
    estadosClienteIniciales,
    estadosProyectoIniciales,
    estadosTareaIniciales,
    estadosUsuarioIniciales,
    unidadesMedidaIniciales,
    tiposMovimientoIniciales,
    usuariosIniciales,
    clientesIniciales,
    proyectosIniciales,
    asignacionesIniciales,
    tareasIniciales,
    consumiblesIniciales,
    herramientasIniciales,
    movimientosIniciales,
    incidenciasIniciales
} from "../Datos/datosIniciales";

function copiarLista(lista) {
    const copia = [];
    for (let i = 0; i < lista.length; i++) {
        copia.push({ ...lista[i] });
    }
    return copia;
}

export const dbRoles = copiarLista(rolesIniciales);
export const dbEspecialidades = copiarLista(especialidadesIniciales);
export const dbEstadosCliente = copiarLista(estadosClienteIniciales);
export const dbEstadosProyecto = copiarLista(estadosProyectoIniciales);
export const dbEstadosTarea = copiarLista(estadosTareaIniciales);
export const dbEstadosUsuario = copiarLista(estadosUsuarioIniciales);
export const dbUnidadesMedida = copiarLista(unidadesMedidaIniciales);
export const dbTiposMovimiento = copiarLista(tiposMovimientoIniciales);

export const dbUsuarios = copiarLista(usuariosIniciales);
export const dbClientes = copiarLista(clientesIniciales);
export const dbProyectos = copiarLista(proyectosIniciales);
export const dbAsignaciones = copiarLista(asignacionesIniciales);

export const dbTareas = copiarLista(tareasIniciales);
export const dbConsumibles = copiarLista(consumiblesIniciales);
export const dbHerramientas = copiarLista(herramientasIniciales);
export const dbMovimientos = copiarLista(movimientosIniciales);
export const dbIncidencias = copiarLista(incidenciasIniciales);

export function generarSiguienteId(lista, prefijo) {
    let maximo = 0;
    for (let i = 0; i < lista.length; i++) {
        const partes = lista[i].id.split("_");
        const numero = parseInt(partes[1], 10) || 0;
        if (numero > maximo) {
            maximo = numero;
        }
    }
    return prefijo + "_" + (maximo + 1);
}

export function generarSiguienteNumero(lista, idProyecto) {
    let maximo = 0;
    for (let i = 0; i < lista.length; i++) {
        if (lista[i].idProyecto === idProyecto && lista[i].numero > maximo) {
            maximo = lista[i].numero;
        }
    }
    return maximo + 1;
}

export function armarClave(idProyecto, numero) {
    return idProyecto + "-" + numero;
}

export function separarClave(clave) {
    const texto = String(clave);
    const posicion = texto.lastIndexOf("-");
    return {
        idProyecto: texto.substring(0, posicion),
        numero: Number(texto.substring(posicion + 1))
    };
}

export function buscarPorId(lista, id) {
    for (let i = 0; i < lista.length; i++) {
        if (lista[i].id === id) {
            return lista[i];
        }
    }
    return null;
}

export function buscarIndicePorId(lista, id) {
    for (let i = 0; i < lista.length; i++) {
        if (lista[i].id === id) {
            return i;
        }
    }
    return -1;
}

export function buscarIndicePorNumero(lista, idProyecto, numero) {
    for (let i = 0; i < lista.length; i++) {
        if (lista[i].idProyecto === idProyecto && lista[i].numero === numero) {
            return i;
        }
    }
    return -1;
}

export function obtenerNombre(lista, id) {
    const registro = buscarPorId(lista, id);
    if (registro) {
        return registro.nombre;
    }
    return "-";
}

export function esEstadoTareaCompletada(idEstadoTarea) {
    const estado = buscarPorId(dbEstadosTarea, idEstadoTarea);
    return estado !== null && estado.nombre === "Completada";
}
