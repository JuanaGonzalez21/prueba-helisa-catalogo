import { type ArgumentsHost, NotFoundException } from '@nestjs/common';
import { FiltroErroresHttp } from './filtro-errores-http.js';

const respuestaFalsa = () => {
  const respuesta = {
    estado: 0,
    cuerpo: undefined as unknown,
    status(estado: number) {
      respuesta.estado = estado;
      return respuesta;
    },
    json(cuerpo: unknown) {
      respuesta.cuerpo = cuerpo;
    },
  };
  const host = {
    switchToHttp: () => ({ getResponse: () => respuesta }),
  } as unknown as ArgumentsHost;
  return { respuesta, host };
};

describe('FiltroErroresHttp', () => {
  it('traduce una HttpException a la forma del contrato', () => {
    const { respuesta, host } = respuestaFalsa();

    new FiltroErroresHttp().catch(new NotFoundException('No está'), host);

    expect(respuesta.estado).toBe(404);
    expect(respuesta.cuerpo).toEqual({
      error: 'RECURSO_NO_EXISTE',
      mensaje: 'No está',
    });
  });

  it('responde 500 sin filtrar detalles internos ante un error inesperado', () => {
    const { respuesta, host } = respuestaFalsa();

    new FiltroErroresHttp().catch(new Error('detalle interno'), host);

    expect(respuesta.estado).toBe(500);
    expect(respuesta.cuerpo).toEqual({
      error: 'ERROR_INTERNO',
      mensaje: 'Ocurrió un error interno en el servidor',
    });
  });
});
