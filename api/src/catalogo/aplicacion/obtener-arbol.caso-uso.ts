import {
  construirArbol,
  type NodoCuenta,
} from '../dominio/construir-arbol.js';
import type { CuentaRepositorio } from '../dominio/cuenta.repositorio.js';

export class ObtenerArbolCasoUso {
  constructor(private readonly repositorio: CuentaRepositorio) {}

  ejecutar(): NodoCuenta[] {
    return construirArbol(this.repositorio.listar());
  }
}
