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

  // The server computes inheritance and admiteMovimientos, so after every
  // change the tree is reloaded instead of duplicating rules in the client.
  const recargar = useCallback(async () => {
    try {
      setArbol(await obtenerArbol())
      setError(null)
    } catch (e) {
      setError(aErrorFormulario(e).mensaje)
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => {
    void recargar()
  }, [recargar])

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

function aErrorFormulario(e: unknown): ErrorFormulario {
  if (e instanceof ErrorCatalogo) return { mensaje: e.message, campo: e.campo }
  return { mensaje: 'Ocurrió un error inesperado' }
}
