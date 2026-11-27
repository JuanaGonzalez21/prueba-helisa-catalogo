import { validarNaturaleza } from './naturaleza.js';
import { ErrorDominio } from './errores.js';

describe('validarNaturaleza', () => {
  it.each(['DEBITO', 'CREDITO'])('acepta %s', (valor) => {
    expect(validarNaturaleza(valor)).toBe(valor);
  });

  it.each(['', 'debito', 'DÉBITO', 'OTRA', ' DEBITO'])(
    'rechaza "%s"',
    (valor) => {
      expect(() => validarNaturaleza(valor)).toThrow(ErrorDominio);
    },
  );

  it('el error indica tipo y campo', () => {
    expect(() => validarNaturaleza('OTRA')).toThrow(
      expect.objectContaining({
        error: 'NATURALEZA_INVALIDA',
        campo: 'naturaleza',
      }),
    );
  });
});
