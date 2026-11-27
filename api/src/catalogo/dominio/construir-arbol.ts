import type { Nivel } from './codigo-cuenta.js';
import type { Cuenta } from './cuenta.js';
import type { Naturaleza } from './naturaleza.js';

export interface NodoCuenta {
  codigo: string;
  nombre: string;
  nivel: Nivel;
  naturaleza: Naturaleza;
  admiteMovimientos: boolean;
  hijas: NodoCuenta[];
}

/**
 * Converts the flat list into a Composite tree. Sorting by code guarantees
 * that every parent is processed before its children, because a parent's
 * code is a prefix of its children's codes.
 */
export function construirArbol(cuentas: readonly Cuenta[]): NodoCuenta[] {
  const ordenadas = [...cuentas].sort((a, b) =>
    a.codigo.valor.localeCompare(b.codigo.valor),
  );
  const nodos = new Map<string, NodoCuenta>();
  const raices: NodoCuenta[] = [];

  for (const cuenta of ordenadas) {
    const codigoPadre = cuenta.codigo.padre?.valor;
    const padre = codigoPadre ? nodos.get(codigoPadre) : undefined;

    if (codigoPadre && !padre) {
      throw new Error(
        `La cuenta ${cuenta.codigo.valor} no tiene a su padre ${codigoPadre} en la lista`,
      );
    }

    const nodo = crearNodo(cuenta, padre);
    nodos.set(nodo.codigo, nodo);

    if (padre) {
      padre.hijas.push(nodo);
      padre.admiteMovimientos = false;
    } else {
      raices.push(nodo);
    }
  }

  return raices;
}

function crearNodo(cuenta: Cuenta, padre: NodoCuenta | undefined): NodoCuenta {
  const naturaleza = padre?.naturaleza ?? cuenta.naturaleza;
  if (naturaleza === null) {
    throw new Error(`La clase ${cuenta.codigo.valor} no tiene naturaleza`);
  }

  return {
    codigo: cuenta.codigo.valor,
    nombre: cuenta.nombre,
    nivel: cuenta.codigo.nivel,
    naturaleza,
    admiteMovimientos: true,
    hijas: [],
  };
}
