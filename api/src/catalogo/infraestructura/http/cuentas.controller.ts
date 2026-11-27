import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UseFilters,
} from '@nestjs/common';
import {
  type CuentaCreada,
  CrearCuentaCasoUso,
} from '../../aplicacion/crear-cuenta.caso-uso.js';
import { EliminarCuentaCasoUso } from '../../aplicacion/eliminar-cuenta.caso-uso.js';
import { ObtenerArbolCasoUso } from '../../aplicacion/obtener-arbol.caso-uso.js';
import type { NodoCuenta } from '../../dominio/construir-arbol.js';
import type { DatosCuenta } from '../../dominio/cuenta.js';
import { ErrorDominio } from '../../dominio/errores.js';
import { FiltroErroresDominio } from './filtro-errores-dominio.js';

@Controller('cuentas')
@UseFilters(FiltroErroresDominio)
export class CuentasController {
  constructor(
    private readonly crearCuenta: CrearCuentaCasoUso,
    private readonly obtenerArbol: ObtenerArbolCasoUso,
    private readonly eliminarCuenta: EliminarCuentaCasoUso,
  ) {}

  @Get()
  obtener(): NodoCuenta[] {
    return this.obtenerArbol.ejecutar();
  }

  @Post()
  crear(@Body() cuerpo: unknown) {
    return aRespuesta(this.crearCuenta.ejecutar(leerDatosCuenta(cuerpo)));
  }

  @Delete(':codigo')
  @HttpCode(HttpStatus.NO_CONTENT)
  eliminar(@Param('codigo') codigo: string): void {
    this.eliminarCuenta.ejecutar(codigo);
  }
}

/**
 * Validates the shape of the JSON body without class-validator. Business
 * rules stay in the domain; this only guarantees the expected types.
 */
function leerDatosCuenta(cuerpo: unknown): DatosCuenta {
  // Without a JSON object (text/plain, arrays, empty body) blaming a field
  // would mislead; it is a transport error, not a domain one.
  if (typeof cuerpo !== 'object' || cuerpo === null || Array.isArray(cuerpo)) {
    throw new BadRequestException(
      'El cuerpo debe ser un objeto JSON con codigo y nombre',
    );
  }
  const { codigo, nombre, naturaleza } = cuerpo as Record<string, unknown>;

  if (typeof codigo !== 'string') {
    throw new ErrorDominio(
      'CODIGO_INVALIDO',
      'El código es obligatorio y debe enviarse como texto',
      'codigo',
    );
  }
  if (typeof nombre !== 'string') {
    throw new ErrorDominio(
      'NOMBRE_INVALIDO',
      'El nombre es obligatorio',
      'nombre',
    );
  }
  if (naturaleza != null && typeof naturaleza !== 'string') {
    throw new ErrorDominio(
      'NATURALEZA_INVALIDA',
      'La naturaleza debe ser DEBITO o CREDITO',
      'naturaleza',
    );
  }

  return { codigo, nombre, naturaleza: naturaleza ?? undefined };
}

function aRespuesta({ cuenta, naturaleza }: CuentaCreada) {
  return {
    codigo: cuenta.codigo.valor,
    nombre: cuenta.nombre,
    nivel: cuenta.codigo.nivel,
    naturaleza,
  };
}
