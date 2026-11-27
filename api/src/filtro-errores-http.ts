import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';

const ERROR_POR_ESTADO: Partial<Record<HttpStatus, string>> = {
  [HttpStatus.BAD_REQUEST]: 'SOLICITUD_INVALIDA',
  [HttpStatus.NOT_FOUND]: 'RECURSO_NO_EXISTE',
  [HttpStatus.PAYLOAD_TOO_LARGE]: 'CUERPO_DEMASIADO_GRANDE',
};

/**
 * Global safety net: errors that are not ErrorDominio (malformed JSON,
 * unknown routes, unexpected bugs) still answer with the contract shape
 * { error, mensaje }. ErrorDominio is handled first by the catalog filter.
 */
@Catch()
export class FiltroErroresHttp implements ExceptionFilter {
  private readonly logger = new Logger(FiltroErroresHttp.name);

  catch(excepcion: unknown, host: ArgumentsHost): void {
    const respuesta = host.switchToHttp().getResponse<Response>();

    if (excepcion instanceof HttpException) {
      const estado = excepcion.getStatus();
      respuesta.status(estado).json({
        error: ERROR_POR_ESTADO[estado as HttpStatus] ?? 'ERROR_HTTP',
        mensaje: excepcion.message,
      });
      return;
    }

    this.logger.error(excepcion);
    respuesta.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      error: 'ERROR_INTERNO',
      mensaje: 'Ocurrió un error interno en el servidor',
    });
  }
}
