import { Module, type Provider } from '@nestjs/common';
import { CrearCuentaCasoUso } from './aplicacion/crear-cuenta.caso-uso.js';
import { EliminarCuentaCasoUso } from './aplicacion/eliminar-cuenta.caso-uso.js';
import { ObtenerArbolCasoUso } from './aplicacion/obtener-arbol.caso-uso.js';
import {
  CUENTA_REPOSITORIO,
  type CuentaRepositorio,
} from './dominio/cuenta.repositorio.js';
import { CuentasController } from './infraestructura/http/cuentas.controller.js';
import { CuentaEnMemoriaRepositorio } from './infraestructura/persistencia/cuenta-en-memoria.repositorio.js';

// Use cases are plain classes (no Nest decorators); the module wires them.
const casoDeUso = <T>(
  Clase: new (repositorio: CuentaRepositorio) => T,
): Provider => ({
  provide: Clase,
  useFactory: (repositorio: CuentaRepositorio) => new Clase(repositorio),
  inject: [CUENTA_REPOSITORIO],
});

@Module({
  controllers: [CuentasController],
  providers: [
    {
      provide: CUENTA_REPOSITORIO,
      useFactory: () => new CuentaEnMemoriaRepositorio(),
    },
    casoDeUso(CrearCuentaCasoUso),
    casoDeUso(ObtenerArbolCasoUso),
    casoDeUso(EliminarCuentaCasoUso),
  ],
})
export class CatalogoModule {}
