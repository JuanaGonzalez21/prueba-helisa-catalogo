import { CuentaEnMemoriaRepositorio } from '../infraestructura/persistencia/cuenta-en-memoria.repositorio.js';
import { EliminarCuentaCasoUso } from './eliminar-cuenta.caso-uso.js';

describe('EliminarCuentaCasoUso', () => {
  const preparar = () => {
    const repositorio = new CuentaEnMemoriaRepositorio();
    return {
      repositorio,
      eliminarCuenta: new EliminarCuentaCasoUso(repositorio),
    };
  };

  it('elimina una cuenta sin hijas', () => {
    const { repositorio, eliminarCuenta } = preparar();

    eliminarCuenta.ejecutar('110510');

    expect(repositorio.buscar('110510')).toBeNull();
  });

  it.each(['9', 'abc'])('rechaza el código inexistente "%s"', (codigo) => {
    const { eliminarCuenta } = preparar();

    expect(() => eliminarCuenta.ejecutar(codigo)).toThrow(
      expect.objectContaining({ error: 'CUENTA_NO_EXISTE', campo: 'codigo' }),
    );
  });

  it('rechaza una cuenta con hijas y no la elimina', () => {
    const { repositorio, eliminarCuenta } = preparar();

    expect(() => eliminarCuenta.ejecutar('1105')).toThrow(
      expect.objectContaining({ error: 'CUENTA_CON_HIJAS', campo: 'codigo' }),
    );
    expect(repositorio.buscar('1105')).not.toBeNull();
  });
});
