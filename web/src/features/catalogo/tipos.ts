export type Naturaleza = 'DEBITO' | 'CREDITO'

export type Nivel = 'CLASE' | 'GRUPO' | 'CUENTA' | 'SUBCUENTA'

/** Tree node exactly as GET /cuentas returns it. */
export interface Nodo {
  codigo: string
  nombre: string
  nivel: Nivel
  naturaleza: Naturaleza
  admiteMovimientos: boolean
  hijas: Nodo[]
}

export interface NuevaCuenta {
  codigo: string
  nombre: string
  naturaleza?: Naturaleza
}

/** Error body returned by the API. */
export interface ErrorApi {
  error: string
  mensaje: string
  campo?: string
}
