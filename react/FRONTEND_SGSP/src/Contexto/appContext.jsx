import { createContext, useContext, useState } from 'react'
import { iniciarSesion } from '../Servicios/servicioAuth'
import { obtenerUsuarioPorId } from '../Servicios/servicioUsuarios'

const ContextoApp = createContext(null)

export function AppProvider({ children }) {
    const [sesion, setSesion] = useState(null)
    const [version, setVersion] = useState(0)

    function refrescar() {
        setVersion((anterior) => anterior + 1)
    }

    function ingresar(correo, clave, rol) {
        const resultado = iniciarSesion(correo, clave, rol)
        if (resultado.ok) {
            setSesion({ rol: resultado.rol, idUsuario: resultado.idUsuario })
        }
        return resultado
    }

    function cerrarSesion() {
        setSesion(null)
    }

    let usuarioActual = null
    if (sesion) {
        usuarioActual = obtenerUsuarioPorId(sesion.idUsuario)
    }

    const valor = {
        sesion: sesion,
        usuarioActual: usuarioActual,
        version: version,
        ingresar: ingresar,
        cerrarSesion: cerrarSesion,
        refrescar: refrescar
    }

    return <ContextoApp.Provider value={valor}>{children}</ContextoApp.Provider>
}

export function usarApp() {
    return useContext(ContextoApp)
}
