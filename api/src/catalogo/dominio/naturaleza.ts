import { ErrorDominio } from './errores.js';

export const NATURALEZAS = ['DEBITO', 'CREDITO'] as const;

export type Naturaleza = (typeof NATURALEZAS)[number];

export function validarNaturaleza(valor: string): Naturaleza {
  if (!(NATURALEZAS as readonly string[]).includes(valor)) {
    throw new ErrorDominio(
      'NATURALEZA_INVALIDA',
      `La naturaleza "${valor}" debe ser DEBITO o CREDITO`,
      'naturaleza',
    );
  }
  return valor as Naturaleza;
}
