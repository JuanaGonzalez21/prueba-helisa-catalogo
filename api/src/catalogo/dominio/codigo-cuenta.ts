import { ErrorDominio } from './errores.js';

export type Nivel = 'CLASE' | 'GRUPO' | 'CUENTA' | 'SUBCUENTA';

const NIVEL_POR_LONGITUD: Readonly<Record<number, Nivel>> = {
  1: 'CLASE',
  2: 'GRUPO',
  4: 'CUENTA',
  6: 'SUBCUENTA',
};

const LONGITUD_PADRE: Readonly<Record<Nivel, number | null>> = {
  CLASE: null,
  GRUPO: 1,
  CUENTA: 2,
  SUBCUENTA: 4,
};

const SOLO_DIGITOS = /^[0-9]+$/;

export class CodigoCuenta {
  private constructor(
    readonly valor: string,
    readonly nivel: Nivel,
  ) {}

  static crear(valor: string): CodigoCuenta {
    if (!SOLO_DIGITOS.test(valor)) {
      throw new ErrorDominio(
        'CODIGO_INVALIDO',
        `El código "${valor}" debe contener solo dígitos`,
        'codigo',
      );
    }

    const nivel = NIVEL_POR_LONGITUD[valor.length];
    if (!nivel) {
      throw new ErrorDominio(
        'CODIGO_INVALIDO',
        `El código "${valor}" debe tener 1, 2, 4 o 6 dígitos`,
        'codigo',
      );
    }

    return new CodigoCuenta(valor, nivel);
  }

  /** The class is always the first digit: 110505 belongs to class 1. */
  get clase(): CodigoCuenta {
    return this.nivel === 'CLASE'
      ? this
      : CodigoCuenta.crear(this.valor.slice(0, 1));
  }

  get padre(): CodigoCuenta | null {
    const longitud = LONGITUD_PADRE[this.nivel];
    return longitud === null
      ? null
      : CodigoCuenta.crear(this.valor.slice(0, longitud));
  }
}
