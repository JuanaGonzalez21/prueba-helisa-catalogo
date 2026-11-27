import { Cuenta } from '../../dominio/cuenta.js';
import type { CuentaRepositorio } from '../../dominio/cuenta.repositorio.js';

export const catalogoPrecargado = (): Cuenta[] => [
  Cuenta.crear({ codigo: '1', nombre: 'Activo', naturaleza: 'DEBITO' }),
  Cuenta.crear({ codigo: '11', nombre: 'Disponible' }),
  Cuenta.crear({ codigo: '1105', nombre: 'Caja' }),
  Cuenta.crear({ codigo: '110505', nombre: 'Caja general' }),
  Cuenta.crear({ codigo: '110510', nombre: 'Caja menor' }),
  Cuenta.crear({ codigo: '2', nombre: 'Pasivo', naturaleza: 'CREDITO' }),
  Cuenta.crear({ codigo: '21', nombre: 'Obligaciones financieras' }),
  Cuenta.crear({ codigo: '2105', nombre: 'Bancos nacionales' }),
];

export class CuentaEnMemoriaRepositorio implements CuentaRepositorio {
  private readonly cuentas = new Map<string, Cuenta>();

  constructor(iniciales: Cuenta[] = catalogoPrecargado()) {
    for (const cuenta of iniciales) this.guardar(cuenta);
  }

  buscar(codigo: string): Cuenta | null {
    return this.cuentas.get(codigo) ?? null;
  }

  listar(): Cuenta[] {
    return [...this.cuentas.values()];
  }

  guardar(cuenta: Cuenta): void {
    this.cuentas.set(cuenta.codigo.valor, cuenta);
  }

  eliminar(codigo: string): void {
    this.cuentas.delete(codigo);
  }

  tieneHijas(codigo: string): boolean {
    return this.listar().some((cuenta) => cuenta.codigo.padre?.valor === codigo);
  }
}
