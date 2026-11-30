import { useLayoutEffect } from 'react'

const registro = {}

function montarBloque(bloque) {
    const existente = registro[bloque.id]
    if (existente) {
        existente.usos = existente.usos + 1
        return
    }

    const elemento = document.createElement('style')
    elemento.dataset.sgsp = bloque.id
    elemento.dataset.orden = String(bloque.orden)
    elemento.textContent = bloque.css

    const hojas = document.head.querySelectorAll('style[data-sgsp]')
    let siguiente = null
    for (let i = 0; i < hojas.length; i++) {
        if (Number(hojas[i].dataset.orden) > bloque.orden) {
            siguiente = hojas[i]
            break
        }
    }
    document.head.insertBefore(elemento, siguiente)
    registro[bloque.id] = { elemento: elemento, usos: 1 }
}

function desmontarBloque(bloque) {
    const existente = registro[bloque.id]
    if (!existente) return
    existente.usos = existente.usos - 1
    if (existente.usos <= 0) {
        existente.elemento.remove()
        delete registro[bloque.id]
    }
}

export function usarEstilos(...bloques) {
    useLayoutEffect(() => {
        for (let i = 0; i < bloques.length; i++) {
            montarBloque(bloques[i])
        }
        return () => {
            for (let i = 0; i < bloques.length; i++) {
                desmontarBloque(bloques[i])
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
}

export function bloquePagina(id, css) {
    return { id: id, css: css, orden: 30 }
}
