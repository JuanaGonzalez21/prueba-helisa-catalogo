import { CodigoCuenta } from './codigo-cuenta.js';
import { ErrorDominio } from './errores.js';

describe('CodigoCuenta', () => {
  it.each([
    ['1', 'CLASE'],
    ['11', 'GRUPO'],
    ['1105', 'CUENTA'],
    ['110505', 'SUBCUENTA'],
  ])('el código %s tiene nivel %s', (valor, nivel) => {
    expect(CodigoCuenta.crear(valor).nivel).toBe(nivel);
  });

  it('conserva el valor como string, incluidos los ceros', () => {
    expect(CodigoCuenta.crear('110505').valor).toBe('110505');
    expect(CodigoCuenta.crear('10').valor).toBe('10');
  });

  it.each([
    ['110505', '1105'],
    ['1105', '11'],
    ['11', '1'],
  ])('el padre de %s es %s', (valor, padre) => {
    expect(CodigoCuenta.crear(valor).padre?.valor).toBe(padre);
  });

  it('una clase no tiene padre', () => {
    expect(CodigoCuenta.crear('1').padre).toBeNull();
  });

  it.each([
    ['110505', '1'],
    ['2105', '2'],
    ['3', '3'],
  ])('la clase de %s es %s', (valor, clase) => {
    expect(CodigoCuenta.crear(valor).clase.valor).toBe(clase);
  });

  it.each(['', '123', '12345', '1234567'])(
    'rechaza la longitud inválida de "%s"',
    (valor) => {
      expect(() => CodigoCuenta.crear(valor)).toThrow(ErrorDominio);
    },
  );

  it.each(['1a', ' 11', '11 ', '-1', '1.05', '١١'])(
    'rechaza "%s" porque no son solo dígitos',
    (valor) => {
      expect(() => CodigoCuenta.crear(valor)).toThrow(ErrorDominio);
    },
  );

  it('el error indica tipo, mensaje y campo', () => {
    try {
      CodigoCuenta.crear('123');
      expect.unreachable('debía lanzar ErrorDominio');
    } catch (e) {
      expect(e).toMatchObject({
        error: 'CODIGO_INVALIDO',
        campo: 'codigo',
      });
      expect((e as ErrorDominio).message).toContain('123');
    }
  });
});
