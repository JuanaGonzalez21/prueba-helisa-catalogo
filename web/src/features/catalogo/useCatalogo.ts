import { useCallback, useEffect, useState } from 'react'
import {
  crearCuenta,
  eliminarCuenta,
  ErrorCatalogo,
  obtenerArbol,
} from './api'
import type { Nodo, NuevaCuenta } from './tipos'

export interface ErrorFormulario {
  mensaje: string
  campo?: string
}

export function useCatalogo() {
  const [arbol, setArbol] = useState<Nodo[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const aplicar = useCallback((resultado: ResultadoConsulta) => {
    if (resultado.ok) {
      setArbol(resultado.arbol)
      setError(null)
    } else {
      setError(resultado.mensaje)
    }
    setCargando(false)
  }, [])

  // The server computes inheritance and admiteMovimientos, so after every
  // change the tree is reloaded instead of duplicating rules in the client.
  const recargar = async () => aplicar(await consultarArbol())

  useEffect(() => {
    // Ignores a late response if the component unmounted (or StrictMode
    // ran the effect twice), so stale data never overwrites the state.
    let vigente = true
    void consultarArbol().then((resultado) => {
      if (vigente) aplicar(resultado)
    })
    return () => {
      vigente = false
    }
  }, [aplicar])

  const crear = async (datos: NuevaCuenta): Promise<ErrorFormulario | null> => {
    try {
      await crearCuenta(datos)
      await recargar()
      return null
    } catch (e) {
      return aErrorFormulario(e)
    }
  }

  const eliminar = async (codigo: string): Promise<void> => {
    try {
      await eliminarCuenta(codigo)
      await recargar()
    } catch (e) {
      setError(aErrorFormulario(e).mensaje)
    }
  }

  return { arbol, cargando, error, crear, eliminar }
}

type ResultadoConsulta =
  | { ok: true; arbol: Nodo[] }
  | { ok: false; mensaje: string }

async function consultarArbol(): Promise<ResultadoConsulta> {
  try {
    return { ok: true, arbol: await obtenerArbol() }
  } catch (e) {
    return { ok: false, mensaje: aErrorFormulario(e).mensaje }
  }
}

function aErrorFormulario(e: unknown): ErrorFormulario {
  if (e instanceof ErrorCatalogo) return { mensaje: e.message, campo: e.campo }
  return { mensaje: 'Ocurrió un error inesperado' }
}
