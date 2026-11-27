import { Cuenta, type DatosCuenta } from '../dominio/cuenta.js';
import type { CuentaRepositorio } from '../dominio/cuenta.repositorio.js';
import { ErrorDominio } from '../dominio/errores.js';

export class CrearCuentaCasoUso {
  constructor(private readonly repositorio: CuentaRepositorio) {}

  ejecutar(datos: DatosCuenta): Cuenta {
    const cuenta = Cuenta.crear(datos);
    const codigo = cuenta.codigo.valor;

    if (this.repositorio.buscar(codigo)) {
      throw new ErrorDominio(
        'CUENTA_DUPLICADA',
        `La cuenta ${codigo} ya existe`,
        'codigo',
      );
    }

    const padre = cuenta.codigo.padre;
    if (padre && !this.repositorio.buscar(padre.valor)) {
      throw new ErrorDominio(
        'PADRE_NO_EXISTE',
        `La cuenta padre ${padre.valor} no existe`,
        'codigo',
      );
    }

    this.repositorio.guardar(cuenta);
    return cuenta;
  }
}
