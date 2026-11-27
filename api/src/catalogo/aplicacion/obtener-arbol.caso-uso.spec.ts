import { CuentaEnMemoriaRepositorio } from '../infraestructura/persistencia/cuenta-en-memoria.repositorio.js';
import { ObtenerArbolCasoUso } from './obtener-arbol.caso-uso.js';

describe('ObtenerArbolCasoUso', () => {
  it('devuelve el árbol de las cuentas guardadas', () => {
    const obtenerArbol = new ObtenerArbolCasoUso(
      new CuentaEnMemoriaRepositorio(),
    );

    const arbol = obtenerArbol.ejecutar();

    expect(arbol.map((nodo) => nodo.codigo)).toEqual(['1', '2']);
  });
});
