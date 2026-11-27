import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { CatalogoModule } from './catalogo/catalogo.module.js';
import { FiltroErroresHttp } from './filtro-errores-http.js';

@Module({
  imports: [CatalogoModule],
  providers: [{ provide: APP_FILTER, useClass: FiltroErroresHttp }],
})
export class AppModule {}
