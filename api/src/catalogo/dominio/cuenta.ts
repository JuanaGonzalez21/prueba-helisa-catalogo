import { CodigoCuenta } from './codigo-cuenta.js';
import { ErrorDominio } from './errores.js';
import { type Naturaleza, validarNaturaleza } from './naturaleza.js';

export interface DatosCuenta {
  codigo: string;
  nombre: string;
  /** Raw input: any value other than undefined counts as "sent". */
  naturaleza?: unknown;
}

export class Cuenta {
  private constructor(
    readonly codigo: CodigoCuenta,
    readonly nombre: string,
    readonly naturaleza: Naturaleza | null,
  ) {}

  static crear(datos: DatosCuenta): Cuenta {
    const codigo = CodigoCuenta.crear(datos.codigo);
    const nombre = Cuenta.validarNombre(datos.nombre);
    const naturaleza = Cuenta.validarNaturalezaSegunNivel(
      codigo,
      datos.naturaleza,
    );
    return new Cuenta(codigo, nombre, naturaleza);
  }

  private static validarNombre(nombre: string): string {
    const limpio = nombre.trim().replace(/\s+/g, ' ');
    if (limpio === '') {
      throw new ErrorDominio(
        'NOMBRE_INVALIDO',
        'El nombre es obligatorio',
        'nombre',
      );
    }
    return limpio;
  }

  private static validarNaturalezaSegunNivel(
    codigo: CodigoCuenta,
    naturaleza: unknown,
  ): Naturaleza | null {
    if (codigo.nivel !== 'CLASE') {
      if (naturaleza !== undefined) {
        throw new ErrorDominio(
          'NATURALEZA_NO_PERMITIDA',
          `La cuenta ${codigo.valor} hereda la naturaleza de su clase`,
          'naturaleza',
        );
      }
      return null;
    }

    if (naturaleza === undefined) {
      throw new ErrorDominio(
        'NATURALEZA_REQUERIDA',
        `La clase ${codigo.valor} debe indicar naturaleza DEBITO o CREDITO`,
        'naturaleza',
      );
    }
    return validarNaturaleza(naturaleza);
  }
}
