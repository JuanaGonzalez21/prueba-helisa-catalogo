import { construirArbol, type NodoCuenta } from './construir-arbol.js';
import { Cuenta } from './cuenta.js';

const catalogoPrecargado = (): Cuenta[] => [
  Cuenta.crear({ codigo: '1', nombre: 'Activo', naturaleza: 'DEBITO' }),
  Cuenta.crear({ codigo: '11', nombre: 'Disponible' }),
  Cuenta.crear({ codigo: '1105', nombre: 'Caja' }),
  Cuenta.crear({ codigo: '110505', nombre: 'Caja general' }),
  Cuenta.crear({ codigo: '110510', nombre: 'Caja menor' }),
  Cuenta.crear({ codigo: '2', nombre: 'Pasivo', naturaleza: 'CREDITO' }),
  Cuenta.crear({ codigo: '21', nombre: 'Obligaciones financieras' }),
  Cuenta.crear({ codigo: '2105', nombre: 'Bancos nacionales' }),
];

const codigos = (nodos: NodoCuenta[]) => nodos.map((nodo) => nodo.codigo);

describe('construirArbol', () => {
  it('arma la jerarquía a partir de la lista plana', () => {
    const arbol = construirArbol(catalogoPrecargado());

    expect(codigos(arbol)).toEqual(['1', '2']);
    const [activo] = arbol;
    expect(codigos(activo.hijas)).toEqual(['11']);
    expect(codigos(activo.hijas[0].hijas)).toEqual(['1105']);
    expect(codigos(activo.hijas[0].hijas[0].hijas)).toEqual([
      '110505',
      '110510',
    ]);
  });

  it('las hojas heredan la naturaleza y admiten movimientos', () => {
    const [activo, pasivo] = construirArbol(catalogoPrecargado());
    const cajaGeneral = activo.hijas[0].hijas[0].hijas[0];
    const bancos = pasivo.hijas[0].hijas[0];

    expect(cajaGeneral).toEqual({
      codigo: '110505',
      nombre: 'Caja general',
      nivel: 'SUBCUENTA',
      naturaleza: 'DEBITO',
      admiteMovimientos: true,
      hijas: [],
    });
    expect(bancos.naturaleza).toBe('CREDITO');
    expect(bancos.admiteMovimientos).toBe(true);
  });

  it('las cuentas con hijas no admiten movimientos', () => {
    const [activo] = construirArbol(catalogoPrecargado());
    const caja = activo.hijas[0].hijas[0];

    expect(activo.admiteMovimientos).toBe(false);
    expect(caja.admiteMovimientos).toBe(false);
  });

  it('da el mismo árbol aunque la lista llegue desordenada', () => {
    const desordenada = catalogoPrecargado().reverse();

    expect(construirArbol(desordenada)).toEqual(
      construirArbol(catalogoPrecargado()),
    );
  });

  it('una lista vacía da un árbol vacío', () => {
    expect(construirArbol([])).toEqual([]);
  });

  it('falla si una cuenta no tiene a su padre en la lista', () => {
    const huerfana = [Cuenta.crear({ codigo: '11', nombre: 'Disponible' })];

    expect(() => construirArbol(huerfana)).toThrow('11');
  });
});
