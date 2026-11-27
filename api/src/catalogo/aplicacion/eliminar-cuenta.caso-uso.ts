import type { CuentaRepositorio } from '../dominio/cuenta.repositorio.js';
import { ErrorDominio } from '../dominio/errores.js';

export class EliminarCuentaCasoUso {
  constructor(private readonly repositorio: CuentaRepositorio) {}

  ejecutar(codigo: string): void {
    if (!this.repositorio.buscar(codigo)) {
      throw new ErrorDominio(
        'CUENTA_NO_EXISTE',
        `La cuenta ${codigo} no existe`,
        'codigo',
      );
    }

    if (this.repositorio.tieneHijas(codigo)) {
      throw new ErrorDominio(
        'CUENTA_CON_HIJAS',
        `La cuenta ${codigo} tiene cuentas hijas y no se puede eliminar`,
        'codigo',
      );
    }

    this.repositorio.eliminar(codigo);
  }
}
