import type { Cuenta } from './cuenta.js';

export const CUENTA_REPOSITORIO = Symbol('CUENTA_REPOSITORIO');

export interface CuentaRepositorio {
  buscar(codigo: string): Cuenta | null;
  listar(): Cuenta[];
  guardar(cuenta: Cuenta): void;
  eliminar(codigo: string): void;
  tieneHijas(codigo: string): boolean;
}
