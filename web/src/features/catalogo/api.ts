import type { ErrorApi, Nodo, NuevaCuenta } from './tipos'

const base = import.meta.env.VITE_API_URL ?? 'http://localhost:3000'

export class ErrorCatalogo extends Error {
  readonly error: string
  readonly campo?: string

  constructor(detalle: ErrorApi) {
    super(detalle.mensaje)
    this.name = 'ErrorCatalogo'
    this.error = detalle.error
    this.campo = detalle.campo
  }
}

export function obtenerArbol(): Promise<Nodo[]> {
  return pedir<Nodo[]>('/cuentas')
}

export function crearCuenta(datos: NuevaCuenta): Promise<void> {
  return pedir<void>('/cuentas', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos),
  })
}

export function eliminarCuenta(codigo: string): Promise<void> {
  return pedir<void>(`/cuentas/${encodeURIComponent(codigo)}`, {
    method: 'DELETE',
  })
}

async function pedir<T>(ruta: string, opciones?: RequestInit): Promise<T> {
  let respuesta: Response
  try {
    respuesta = await fetch(`${base}${ruta}`, opciones)
  } catch {
    throw new ErrorCatalogo({
      error: 'SIN_CONEXION',
      mensaje: `No se pudo conectar con la API en ${base}. Revisa que esté corriendo y que acepte este origen (CORS).`,
    })
  }

  if (!respuesta.ok) throw await leerError(respuesta)
  if (respuesta.status === 204) return undefined as T
  return (await respuesta.json()) as T
}

async function leerError(respuesta: Response): Promise<ErrorCatalogo> {
  const generico: ErrorApi = {
    error: 'ERROR_HTTP',
    mensaje: `La API respondió con estado ${respuesta.status}`,
  }
  try {
    const cuerpo = (await respuesta.json()) as Partial<ErrorApi>
    // Never trust the body shape: without a text mensaje the alert would be empty.
    return new ErrorCatalogo(
      typeof cuerpo.mensaje === 'string' ? (cuerpo as ErrorApi) : generico,
    )
  } catch {
    return new ErrorCatalogo(generico)
  }
}
