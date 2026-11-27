import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';

describe('API /cuentas', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const modulo = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = modulo.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  const api = () => request(app.getHttpServer());

  describe('GET /cuentas', () => {
    it('devuelve el árbol precargado con los campos del contrato', async () => {
      const { body } = await api().get('/cuentas').expect(200);

      expect(body.map((nodo: { codigo: string }) => nodo.codigo)).toEqual([
        '1',
        '2',
      ]);
      expect(body[0].hijas[0].hijas[0].hijas[0]).toEqual({
        codigo: '110505',
        nombre: 'Caja general',
        nivel: 'SUBCUENTA',
        naturaleza: 'DEBITO',
        admiteMovimientos: true,
        hijas: [],
      });
    });
  });

  describe('POST /cuentas', () => {
    it('crea la cuenta y responde 201', async () => {
      const { body } = await api()
        .post('/cuentas')
        .send({ codigo: '110515', nombre: '  Caja auxiliar ' })
        .expect(201);

      expect(body).toEqual({
        codigo: '110515',
        nombre: 'Caja auxiliar',
        nivel: 'SUBCUENTA',
        naturaleza: 'DEBITO',
      });
      const arbol = await api().get('/cuentas');
      expect(
        arbol.body[0].hijas[0].hijas[0].hijas.map(
          (nodo: { codigo: string }) => nodo.codigo,
        ),
      ).toEqual(['110505', '110510', '110515']);
    });

    it('crea una clase con naturaleza', async () => {
      await api()
        .post('/cuentas')
        .send({ codigo: '3', nombre: 'Patrimonio', naturaleza: 'CREDITO' })
        .expect(201);
    });

    it('responde 400 con la forma de error del contrato', async () => {
      const { body } = await api()
        .post('/cuentas')
        .send({ codigo: '123', nombre: 'X' })
        .expect(400);

      expect(body).toEqual({
        error: 'CODIGO_INVALIDO',
        mensaje: 'El código "123" debe tener 1, 2, 4 o 6 dígitos',
        campo: 'codigo',
      });
    });

    it.each([
      [{ codigo: 110515, nombre: 'Número' }, 'CODIGO_INVALIDO'],
      [{ codigo: '110515' }, 'NOMBRE_INVALIDO'],
      [{ codigo: '3', nombre: 'Patrimonio' }, 'NATURALEZA_REQUERIDA'],
      [
        { codigo: '12', nombre: 'Inversiones', naturaleza: 'DEBITO' },
        'NATURALEZA_NO_PERMITIDA',
      ],
      [{ codigo: '3', nombre: 'Patrimonio', naturaleza: 7 }, 'NATURALEZA_INVALIDA'],
      [
        { codigo: '3', nombre: 'Patrimonio', naturaleza: null },
        'NATURALEZA_INVALIDA',
      ],
      [
        { codigo: '1106', nombre: 'Caja nueva', naturaleza: null },
        'NATURALEZA_NO_PERMITIDA',
      ],
    ])('responde 400 para %j', async (cuerpo, error) => {
      const { body } = await api().post('/cuentas').send(cuerpo).expect(400);

      expect(body.error).toBe(error);
    });

    it('responde 409 si el código ya existe', async () => {
      const { body } = await api()
        .post('/cuentas')
        .send({ codigo: '1105', nombre: 'Otra caja' })
        .expect(409);

      expect(body.error).toBe('CUENTA_DUPLICADA');
    });

    it('responde 422 si el padre no existe', async () => {
      const { body } = await api()
        .post('/cuentas')
        .send({ codigo: '1205', nombre: 'Inversiones' })
        .expect(422);

      expect(body).toEqual({
        error: 'PADRE_NO_EXISTE',
        mensaje: 'La cuenta padre 12 no existe',
        campo: 'codigo',
      });
    });
  });

  describe('errores fuera del dominio', () => {
    it('responde un JSON mal escrito con la forma del contrato', async () => {
      const { body } = await api()
        .post('/cuentas')
        .set('Content-Type', 'application/json')
        .send('{mal')
        .expect(400);

      expect(body).toEqual({
        error: 'SOLICITUD_INVALIDA',
        mensaje: expect.any(String),
      });
    });

    it.each([
      ['text/plain', '{"codigo":"1107","nombre":"Texto"}'],
      ['application/json', '["1107"]'],
    ])(
      'rechaza un cuerpo %s que no es un objeto JSON',
      async (tipo, cuerpo) => {
        const { body } = await api()
          .post('/cuentas')
          .set('Content-Type', tipo)
          .send(cuerpo)
          .expect(400);

        expect(body).toEqual({
          error: 'SOLICITUD_INVALIDA',
          mensaje: 'El cuerpo debe ser un objeto JSON con codigo y nombre',
        });
      },
    );

    it('responde una ruta inexistente con la forma del contrato', async () => {
      const { body } = await api().get('/no-existe').expect(404);

      expect(body).toEqual({
        error: 'RECURSO_NO_EXISTE',
        mensaje: expect.any(String),
      });
    });
  });

  describe('DELETE /cuentas/:codigo', () => {
    it('elimina una cuenta sin hijas y responde 204', async () => {
      await api().delete('/cuentas/110510').expect(204);

      const { body } = await api().get('/cuentas');
      expect(
        body[0].hijas[0].hijas[0].hijas.map(
          (nodo: { codigo: string }) => nodo.codigo,
        ),
      ).toEqual(['110505']);
    });

    it('responde 404 si no existe', async () => {
      const { body } = await api().delete('/cuentas/9').expect(404);

      expect(body.error).toBe('CUENTA_NO_EXISTE');
    });

    it('responde 409 si tiene hijas', async () => {
      const { body } = await api().delete('/cuentas/1105').expect(409);

      expect(body.error).toBe('CUENTA_CON_HIJAS');
    });
  });
});
