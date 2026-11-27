import { ErrorDominio } from './errores.js';

export const NATURALEZAS = ['DEBITO', 'CREDITO'] as const;

export type Naturaleza = (typeof NATURALEZAS)[number];

export function validarNaturaleza(valor: unknown): Naturaleza {
  if (
    typeof valor !== 'string' ||
    !(NATURALEZAS as readonly string[]).includes(valor)
  ) {
    throw new ErrorDominio(
      'NATURALEZA_INVALIDA',
      `La naturaleza ${JSON.stringify(valor)} debe ser DEBITO o CREDITO`,
      'naturaleza',
    );
  }
  return valor as Naturaleza;
}
