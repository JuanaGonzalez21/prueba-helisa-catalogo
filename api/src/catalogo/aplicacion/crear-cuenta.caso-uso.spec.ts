import { CuentaEnMemoriaRepositorio } from '../infraestructura/persistencia/cuenta-en-memoria.repositorio.js';
import { CrearCuentaCasoUso } from './crear-cuenta.caso-uso.js';

describe('CrearCuentaCasoUso', () => {
  const preparar = () => {
    const repositorio = new CuentaEnMemoriaRepositorio();
    return { repositorio, crearCuenta: new CrearCuentaCasoUso(repositorio) };
  };

  it('crea una cuenta cuyo padre existe', () => {
    const { repositorio, crearCuenta } = preparar();

    const cuenta = crearCuenta.ejecutar({
      codigo: '110515',
      nombre: 'Caja auxiliar',
    });

    expect(cuenta.codigo.valor).toBe('110515');
    expect(repositorio.buscar('110515')).toBe(cuenta);
  });

  it('crea una clase nueva sin padre', () => {
    const { repositorio, crearCuenta } = preparar();

    crearCuenta.ejecutar({
      codigo: '3',
      nombre: 'Patrimonio',
      naturaleza: 'CREDITO',
    });

    expect(repositorio.buscar('3')?.naturaleza).toBe('CREDITO');
  });

  it('rechaza un código duplicado', () => {
    const { crearCuenta } = preparar();

    expect(() =>
      crearCuenta.ejecutar({ codigo: '1105', nombre: 'Otra caja' }),
    ).toThrow(
      expect.objectContaining({ error: 'CUENTA_DUPLICADA', campo: 'codigo' }),
    );
  });

  it('rechaza una cuenta cuyo padre no existe', () => {
    const { repositorio, crearCuenta } = preparar();

    expect(() =>
      crearCuenta.ejecutar({ codigo: '1205', nombre: 'Inversiones' }),
    ).toThrow(
      expect.objectContaining({
        error: 'PADRE_NO_EXISTE',
        message: 'La cuenta padre 12 no existe',
        campo: 'codigo',
      }),
    );
    expect(repositorio.buscar('1205')).toBeNull();
  });

  it('propaga los errores de la entidad sin guardar', () => {
    const { repositorio, crearCuenta } = preparar();

    expect(() => crearCuenta.ejecutar({ codigo: '12', nombre: '  ' })).toThrow(
      expect.objectContaining({ error: 'NOMBRE_INVALIDO' }),
    );
    expect(repositorio.buscar('12')).toBeNull();
  });
});
