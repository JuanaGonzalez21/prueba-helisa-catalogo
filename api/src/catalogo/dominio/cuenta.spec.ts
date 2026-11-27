import { Cuenta } from './cuenta.js';

describe('Cuenta', () => {
  it('crea una clase con su naturaleza', () => {
    const cuenta = Cuenta.crear({
      codigo: '1',
      nombre: 'Activo',
      naturaleza: 'DEBITO',
    });

    expect(cuenta.codigo.valor).toBe('1');
    expect(cuenta.nombre).toBe('Activo');
    expect(cuenta.naturaleza).toBe('DEBITO');
  });

  it('crea una cuenta de otro nivel sin naturaleza propia', () => {
    const cuenta = Cuenta.crear({ codigo: '1105', nombre: 'Caja' });

    expect(cuenta.naturaleza).toBeNull();
  });

  it('quita los espacios sobrantes del nombre', () => {
    const cuenta = Cuenta.crear({ codigo: '11', nombre: '  Disponible  ' });

    expect(cuenta.nombre).toBe('Disponible');
  });

  it.each(['Caja    general', '  Caja \t\n general  '])(
    'reduce los espacios internos repetidos de "%s"',
    (nombre) => {
      expect(Cuenta.crear({ codigo: '1105', nombre }).nombre).toBe(
        'Caja general',
      );
    },
  );

  it.each(['', '   '])('rechaza el nombre vacío "%s"', (nombre) => {
    expect(() => Cuenta.crear({ codigo: '11', nombre })).toThrow(
      expect.objectContaining({ error: 'NOMBRE_INVALIDO', campo: 'nombre' }),
    );
  });

  it('rechaza una clase sin naturaleza', () => {
    expect(() => Cuenta.crear({ codigo: '1', nombre: 'Activo' })).toThrow(
      expect.objectContaining({
        error: 'NATURALEZA_REQUERIDA',
        campo: 'naturaleza',
      }),
    );
  });

  it('rechaza una clase con naturaleza inválida', () => {
    expect(() =>
      Cuenta.crear({ codigo: '1', nombre: 'Activo', naturaleza: 'OTRA' }),
    ).toThrow(expect.objectContaining({ error: 'NATURALEZA_INVALIDA' }));
  });

  it.each(['11', '1105', '110505'])(
    'rechaza naturaleza en %s porque no es clase',
    (codigo) => {
      expect(() =>
        Cuenta.crear({ codigo, nombre: 'Hija', naturaleza: 'CREDITO' }),
      ).toThrow(
        expect.objectContaining({
          error: 'NATURALEZA_NO_PERMITIDA',
          campo: 'naturaleza',
        }),
      );
    },
  );

  it('rechaza naturaleza null en una cuenta que no es clase', () => {
    expect(() =>
      Cuenta.crear({ codigo: '1106', nombre: 'Caja nueva', naturaleza: null }),
    ).toThrow(expect.objectContaining({ error: 'NATURALEZA_NO_PERMITIDA' }));
  });

  it.each([null, 7, ['DEBITO']])(
    'rechaza la naturaleza %j en una clase',
    (naturaleza) => {
      expect(() =>
        Cuenta.crear({ codigo: '3', nombre: 'Patrimonio', naturaleza }),
      ).toThrow(expect.objectContaining({ error: 'NATURALEZA_INVALIDA' }));
    },
  );

  it('rechaza un código inválido', () => {
    expect(() => Cuenta.crear({ codigo: '123', nombre: 'X' })).toThrow(
      expect.objectContaining({ error: 'CODIGO_INVALIDO' }),
    );
  });
});
