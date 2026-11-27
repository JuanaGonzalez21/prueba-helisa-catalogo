import { Cuenta } from '../../dominio/cuenta.js';
import { CuentaEnMemoriaRepositorio } from './cuenta-en-memoria.repositorio.js';

describe('CuentaEnMemoriaRepositorio', () => {
  it('arranca con el catálogo precargado', () => {
    const repositorio = new CuentaEnMemoriaRepositorio();

    expect(repositorio.listar().map((c) => c.codigo.valor).sort()).toEqual([
      '1',
      '11',
      '1105',
      '110505',
      '110510',
      '2',
      '21',
      '2105',
    ]);
  });

  it('puede arrancar vacío', () => {
    expect(new CuentaEnMemoriaRepositorio([]).listar()).toEqual([]);
  });

  it('guarda y busca por código', () => {
    const repositorio = new CuentaEnMemoriaRepositorio([]);
    const clase = Cuenta.crear({
      codigo: '3',
      nombre: 'Patrimonio',
      naturaleza: 'CREDITO',
    });

    repositorio.guardar(clase);

    expect(repositorio.buscar('3')).toBe(clase);
    expect(repositorio.buscar('4')).toBeNull();
  });

  it('elimina por código', () => {
    const repositorio = new CuentaEnMemoriaRepositorio();

    repositorio.eliminar('110510');

    expect(repositorio.buscar('110510')).toBeNull();
  });

  it('sabe si una cuenta tiene hijas directas', () => {
    const repositorio = new CuentaEnMemoriaRepositorio();

    expect(repositorio.tieneHijas('1105')).toBe(true);
    expect(repositorio.tieneHijas('1')).toBe(true);
    expect(repositorio.tieneHijas('110505')).toBe(false);
    expect(repositorio.tieneHijas('2105')).toBe(false);
  });
});
