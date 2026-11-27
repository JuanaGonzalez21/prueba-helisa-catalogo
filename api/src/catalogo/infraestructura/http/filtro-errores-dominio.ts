import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpStatus,
} from '@nestjs/common';
import type { Response } from 'express';
import {
  ErrorDominio,
  type TipoErrorDominio,
} from '../../dominio/errores.js';

// Record forces every new domain error type to declare its HTTP status.
const ESTADO_HTTP: Record<TipoErrorDominio, HttpStatus> = {
  CODIGO_INVALIDO: HttpStatus.BAD_REQUEST,
  NOMBRE_INVALIDO: HttpStatus.BAD_REQUEST,
  NATURALEZA_INVALIDA: HttpStatus.BAD_REQUEST,
  NATURALEZA_REQUERIDA: HttpStatus.BAD_REQUEST,
  NATURALEZA_NO_PERMITIDA: HttpStatus.BAD_REQUEST,
  CUENTA_NO_EXISTE: HttpStatus.NOT_FOUND,
  CUENTA_DUPLICADA: HttpStatus.CONFLICT,
  CUENTA_CON_HIJAS: HttpStatus.CONFLICT,
  PADRE_NO_EXISTE: HttpStatus.UNPROCESSABLE_ENTITY,
};

@Catch(ErrorDominio)
export class FiltroErroresDominio implements ExceptionFilter {
  catch(error: ErrorDominio, host: ArgumentsHost): void {
    host
      .switchToHttp()
      .getResponse<Response>()
      .status(ESTADO_HTTP[error.error])
      .json({ error: error.error, mensaje: error.message, campo: error.campo });
  }
}
