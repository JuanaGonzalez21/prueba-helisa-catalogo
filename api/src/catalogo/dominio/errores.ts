export type TipoErrorDominio = 'CODIGO_INVALIDO' | 'NATURALEZA_INVALIDA';

export class ErrorDominio extends Error {
  readonly error: TipoErrorDominio;
  readonly campo?: string;

  constructor(error: TipoErrorDominio, mensaje: string, campo?: string) {
    super(mensaje);
    this.name = 'ErrorDominio';
    this.error = error;
    this.campo = campo;
  }
}
