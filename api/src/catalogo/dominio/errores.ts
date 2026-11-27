export type TipoErrorDominio =
  | 'CODIGO_INVALIDO'
  | 'NOMBRE_INVALIDO'
  | 'NATURALEZA_INVALIDA'
  | 'NATURALEZA_REQUERIDA'
  | 'NATURALEZA_NO_PERMITIDA'
  | 'CUENTA_DUPLICADA'
  | 'PADRE_NO_EXISTE'
  | 'CUENTA_NO_EXISTE'
  | 'CUENTA_CON_HIJAS';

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
